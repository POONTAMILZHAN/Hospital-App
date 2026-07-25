from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.doctor import Doctor
from app.models.appointment import Appointment, AppointmentStatus
from app.models.review import Review
from app.schemas.appointment import ReviewCreate, ReviewOut

router = APIRouter(prefix="/reviews", tags=["Reviews"])


def _recompute_rating(db: Session, doctor: Doctor) -> None:
    reviews = db.query(Review).filter(Review.doctor_id == doctor.id).all()
    if reviews:
        doctor.rating = round(sum(r.rating for r in reviews) / len(reviews), 2)
        doctor.total_reviews = len(reviews)
    else:
        doctor.rating = 0.0
        doctor.total_reviews = 0


@router.post("", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    payload: ReviewCreate,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current.role != UserRole.PATIENT:
        raise HTTPException(status_code=403, detail="Only patients can review")

    appointment = db.query(Appointment).filter(Appointment.id == payload.appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if appointment.patient_id != current.id:
        raise HTTPException(status_code=403, detail="Access denied")
    if appointment.status != AppointmentStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Can only review completed appointments")
    if appointment.review:
        raise HTTPException(status_code=400, detail="Review already exists for this appointment")

    review = Review(
        doctor_id=appointment.doctor_id,
        patient_id=current.id,
        appointment_id=appointment.id,
        rating=payload.rating,
        comment=payload.comment,
    )
    db.add(review)

    doctor = db.query(Doctor).filter(Doctor.id == appointment.doctor_id).first()
    db.flush()
    _recompute_rating(db, doctor)

    db.commit()
    db.refresh(review)
    return review


@router.get("/doctor/{doctor_id}", response_model=List[ReviewOut])
def list_doctor_reviews(doctor_id: int, db: Session = Depends(get_db)):
    return (
        db.query(Review)
        .filter(Review.doctor_id == doctor_id)
        .order_by(Review.created_at.desc())
        .all()
    )
