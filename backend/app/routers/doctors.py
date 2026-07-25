from datetime import date, datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import hash_password
from app.core.dependencies import get_current_user, get_current_admin, get_current_doctor
from app.models.user import User, UserRole
from app.models.doctor import Doctor, DoctorAvailability
from app.schemas.doctor import (
    DoctorCreate,
    DoctorOut,
    DoctorListOut,
    DoctorUpdate,
    DoctorAvailabilityCreate,
    DoctorAvailabilityOut,
)
from app.services.slot_service import generate_slots_for_date

router = APIRouter(prefix="/doctors", tags=["Doctors"])


@router.post("", response_model=DoctorOut, status_code=status.HTTP_201_CREATED)
def create_doctor(
    payload: DoctorCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        phone=payload.phone,
        role=UserRole.DOCTOR,
    )
    db.add(user)
    db.flush()

    doctor = Doctor(
        user_id=user.id,
        specialty=payload.specialty,
        qualification=payload.qualification,
        experience_years=payload.experience_years,
        consultation_fee=payload.consultation_fee,
        bio=payload.bio,
        license_number=payload.license_number,
        languages=payload.languages,
        slot_duration_minutes=payload.slot_duration_minutes,
    )
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return doctor


@router.get("", response_model=List[DoctorListOut])
def list_doctors(
    q: Optional[str] = Query(None, description="Search by name or specialty"),
    specialty: Optional[str] = None,
    min_experience: Optional[int] = None,
    max_fee: Optional[float] = None,
    min_rating: Optional[float] = None,
    sort_by: str = Query("rating", pattern="^(rating|experience|fee|name)$"),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    query = db.query(Doctor).join(User)

    if q:
        query = query.filter(
            or_(
                User.full_name.ilike(f"%{q}%"),
                Doctor.specialty.ilike(f"%{q}%"),
                Doctor.qualification.ilike(f"%{q}%"),
            )
        )
    if specialty:
        query = query.filter(Doctor.specialty.ilike(f"%{specialty}%"))
    if min_experience is not None:
        query = query.filter(Doctor.experience_years >= min_experience)
    if max_fee is not None:
        query = query.filter(Doctor.consultation_fee <= max_fee)
    if min_rating is not None:
        query = query.filter(Doctor.rating >= min_rating)

    if sort_by == "rating":
        query = query.order_by(Doctor.rating.desc())
    elif sort_by == "experience":
        query = query.order_by(Doctor.experience_years.desc())
    elif sort_by == "fee":
        query = query.order_by(Doctor.consultation_fee.asc())
    elif sort_by == "name":
        query = query.order_by(User.full_name.asc())

    return query.offset(skip).limit(limit).all()


@router.get("/specialties", response_model=List[str])
def list_specialties(db: Session = Depends(get_db)):
    rows = db.query(Doctor.specialty).distinct().all()
    return sorted({r[0] for r in rows if r[0]})


@router.get("/me", response_model=DoctorOut)
def my_doctor_profile(current: User = Depends(get_current_doctor), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    return doctor


@router.patch("/me", response_model=DoctorOut)
def update_my_doctor_profile(
    payload: DoctorUpdate,
    current: User = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(doctor, field, value)
    db.commit()
    db.refresh(doctor)
    return doctor


@router.get("/{doctor_id}", response_model=DoctorOut)
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


@router.get("/{doctor_id}/slots")
def get_doctor_slots(
    doctor_id: int,
    target_date: date = Query(..., description="Date in YYYY-MM-DD"),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    if target_date < datetime.utcnow().date():
        raise HTTPException(status_code=400, detail="Cannot check slots for past dates")
    slots = generate_slots_for_date(db, doctor, target_date)
    return {"doctor_id": doctor_id, "date": target_date.isoformat(), "slots": slots}


@router.post("/me/availability", response_model=DoctorAvailabilityOut, status_code=status.HTTP_201_CREATED)
def add_availability(
    payload: DoctorAvailabilityCreate,
    current: User = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    if payload.end_time <= payload.start_time:
        raise HTTPException(status_code=400, detail="end_time must be after start_time")

    avail = DoctorAvailability(doctor_id=doctor.id, **payload.model_dump())
    db.add(avail)
    db.commit()
    db.refresh(avail)
    return avail


@router.delete("/me/availability/{availability_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_availability(
    availability_id: int,
    current: User = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current.id).first()
    avail = (
        db.query(DoctorAvailability)
        .filter(DoctorAvailability.id == availability_id, DoctorAvailability.doctor_id == doctor.id)
        .first()
    )
    if not avail:
        raise HTTPException(status_code=404, detail="Availability slot not found")
    db.delete(avail)
    db.commit()
