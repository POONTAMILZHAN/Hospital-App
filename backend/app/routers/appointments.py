from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.core.dependencies import get_current_user, get_doctor_or_admin
from app.models.user import User, UserRole
from app.models.doctor import Doctor
from app.models.appointment import Appointment, AppointmentStatus, AppointmentType
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentOut,
    PrescriptionCreate,
    PrescriptionOut,
)
from app.models.prescription import Prescription
from app.services.slot_service import is_slot_available
from app.services.notification_service import create_notification

router = APIRouter(prefix="/appointments", tags=["Appointments"])


def _appointment_query(db: Session):
    return db.query(Appointment).options(
        joinedload(Appointment.patient),
        joinedload(Appointment.doctor).joinedload(Doctor.user),
    )


@router.post("", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def book_appointment(
    payload: AppointmentCreate,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current.role != UserRole.PATIENT:
        raise HTTPException(status_code=403, detail="Only patients can book appointments")

    doctor = db.query(Doctor).filter(Doctor.id == payload.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    if payload.scheduled_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Cannot book appointments in the past")

    if payload.scheduled_at > datetime.utcnow() + timedelta(days=90):
        raise HTTPException(status_code=400, detail="Cannot book appointments more than 90 days in advance")

    if not is_slot_available(db, doctor, payload.scheduled_at):
        raise HTTPException(status_code=409, detail="Slot is not available or already booked")

    meeting_link = None
    if payload.appointment_type == AppointmentType.VIDEO:
        meeting_link = f"https://meet.medicare.local/room/{doctor.id}-{int(datetime.utcnow().timestamp())}"

    appointment = Appointment(
        patient_id=current.id,
        doctor_id=doctor.id,
        scheduled_at=payload.scheduled_at,
        duration_minutes=doctor.slot_duration_minutes,
        appointment_type=payload.appointment_type,
        reason=payload.reason,
        symptoms=payload.symptoms,
        meeting_link=meeting_link,
        status=AppointmentStatus.CONFIRMED,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    create_notification(
        db, doctor.user_id,
        "New Appointment Booked",
        f"{current.full_name} booked an appointment on {payload.scheduled_at.strftime('%b %d, %Y at %I:%M %p')}",
        "success",
        f"/appointments/{appointment.id}",
    )
    create_notification(
        db, current.id,
        "Appointment Confirmed",
        f"Your appointment with Dr. {doctor.user.full_name} is confirmed for {payload.scheduled_at.strftime('%b %d, %Y at %I:%M %p')}",
        "success",
        f"/appointments/{appointment.id}",
    )

    return _appointment_query(db).filter(Appointment.id == appointment.id).first()


@router.get("", response_model=List[AppointmentOut])
def list_appointments(
    status_filter: Optional[AppointmentStatus] = Query(None, alias="status"),
    from_date: Optional[datetime] = None,
    to_date: Optional[datetime] = None,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = _appointment_query(db)

    if current.role == UserRole.PATIENT:
        query = query.filter(Appointment.patient_id == current.id)
    elif current.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
        if not doctor:
            return []
        query = query.filter(Appointment.doctor_id == doctor.id)

    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    if from_date:
        query = query.filter(Appointment.scheduled_at >= from_date)
    if to_date:
        query = query.filter(Appointment.scheduled_at <= to_date)

    return query.order_by(Appointment.scheduled_at.desc()).all()


@router.get("/{appointment_id}", response_model=AppointmentOut)
def get_appointment(
    appointment_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = _appointment_query(db).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current.role == UserRole.PATIENT and appointment.patient_id != current.id:
        raise HTTPException(status_code=403, detail="Access denied")
    if current.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
        if not doctor or appointment.doctor_id != doctor.id:
            raise HTTPException(status_code=403, detail="Access denied")

    return appointment


@router.patch("/{appointment_id}", response_model=AppointmentOut)
def update_appointment(
    appointment_id: int,
    payload: AppointmentUpdate,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current.role == UserRole.PATIENT:
        if appointment.patient_id != current.id:
            raise HTTPException(status_code=403, detail="Access denied")
        if payload.status and payload.status != AppointmentStatus.CANCELLED:
            raise HTTPException(status_code=403, detail="Patients can only cancel appointments")
        if payload.notes or payload.diagnosis:
            raise HTTPException(status_code=403, detail="Patients cannot edit clinical notes")
    elif current.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
        if not doctor or appointment.doctor_id != doctor.id:
            raise HTTPException(status_code=403, detail="Access denied")

    if appointment.status in [AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED]:
        if payload.status and payload.status != appointment.status:
            raise HTTPException(status_code=400, detail=f"Cannot change status of {appointment.status.value} appointment")

    previous_status = appointment.status
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(appointment, field, value)
    db.commit()
    db.refresh(appointment)

    if payload.status and payload.status != previous_status:
        recipient_id = appointment.patient_id if current.role != UserRole.PATIENT else appointment.doctor.user_id
        create_notification(
            db,
            recipient_id,
            f"Appointment {payload.status.value.title()}",
            f"Appointment on {appointment.scheduled_at.strftime('%b %d, %Y at %I:%M %p')} is now {payload.status.value}",
            "warning" if payload.status == AppointmentStatus.CANCELLED else "success",
            f"/appointments/{appointment.id}",
        )

    return _appointment_query(db).filter(Appointment.id == appointment_id).first()


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_appointment(
    appointment_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current.role == UserRole.PATIENT and appointment.patient_id != current.id:
        raise HTTPException(status_code=403, detail="Access denied")

    if appointment.status in [AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED]:
        raise HTTPException(status_code=400, detail="Appointment already finalized")

    appointment.status = AppointmentStatus.CANCELLED
    appointment.cancellation_reason = "Cancelled by user"
    db.commit()


@router.post("/{appointment_id}/prescription", response_model=PrescriptionOut, status_code=status.HTTP_201_CREATED)
def create_prescription(
    appointment_id: int,
    payload: PrescriptionCreate,
    current: User = Depends(get_doctor_or_admin),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
        if not doctor or appointment.doctor_id != doctor.id:
            raise HTTPException(status_code=403, detail="Access denied")

    if appointment.prescription:
        raise HTTPException(status_code=400, detail="Prescription already exists")

    presc = Prescription(appointment_id=appointment_id, **payload.model_dump())
    db.add(presc)
    db.commit()
    db.refresh(presc)

    create_notification(
        db, appointment.patient_id,
        "New Prescription",
        "Your doctor has issued a new prescription",
        "info",
        f"/appointments/{appointment_id}",
    )

    return presc


@router.get("/{appointment_id}/prescription", response_model=Optional[PrescriptionOut])
def get_prescription(
    appointment_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if current.role == UserRole.PATIENT and appointment.patient_id != current.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return appointment.prescription
