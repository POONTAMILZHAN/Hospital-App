from datetime import datetime, timedelta
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_admin, get_current_user
from app.models.user import User, UserRole
from app.models.doctor import Doctor
from app.models.appointment import Appointment, AppointmentStatus
from app.schemas.user import UserOut
from app.schemas.appointment import DashboardStats

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=DashboardStats)
def dashboard_stats(current: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Role-scoped dashboard stats."""
    now = datetime.utcnow()

    if current.role == UserRole.PATIENT:
        base = db.query(Appointment).filter(Appointment.patient_id == current.id)
    elif current.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
        base = db.query(Appointment).filter(Appointment.doctor_id == doctor.id) if doctor else None
    else:
        base = db.query(Appointment)

    if base is None:
        return DashboardStats(
            total_appointments=0,
            upcoming_appointments=0,
            completed_appointments=0,
            cancelled_appointments=0,
        )

    total = base.count()
    upcoming = base.filter(
        Appointment.scheduled_at >= now,
        Appointment.status.in_([AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING]),
    ).count()
    completed = base.filter(Appointment.status == AppointmentStatus.COMPLETED).count()
    cancelled = base.filter(Appointment.status == AppointmentStatus.CANCELLED).count()

    stats = DashboardStats(
        total_appointments=total,
        upcoming_appointments=upcoming,
        completed_appointments=completed,
        cancelled_appointments=cancelled,
    )

    if current.role == UserRole.ADMIN:
        stats.total_patients = db.query(User).filter(User.role == UserRole.PATIENT).count()
        stats.total_doctors = db.query(Doctor).count()
        revenue = (
            db.query(func.sum(Doctor.consultation_fee))
            .join(Appointment, Appointment.doctor_id == Doctor.id)
            .filter(Appointment.status == AppointmentStatus.COMPLETED)
            .scalar()
        )
        stats.total_revenue = float(revenue or 0)
    elif current.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
        if doctor:
            revenue = (
                db.query(func.count(Appointment.id) * doctor.consultation_fee)
                .filter(Appointment.doctor_id == doctor.id, Appointment.status == AppointmentStatus.COMPLETED)
                .scalar()
            )
            stats.total_revenue = float(revenue or 0)

    return stats


@router.get("/users", response_model=List[UserOut])
def list_users(current: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.get("/appointments/trend")
def appointments_trend(days: int = 7, current: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    """Daily appointment counts for the last N days."""
    now = datetime.utcnow()
    start = now - timedelta(days=days)
    rows = (
        db.query(func.date(Appointment.created_at).label("day"), func.count(Appointment.id))
        .filter(Appointment.created_at >= start)
        .group_by("day")
        .all()
    )
    return [{"date": str(day), "count": count} for day, count in rows]
