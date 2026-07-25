from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

from app.models.appointment import AppointmentStatus, AppointmentType
from app.schemas.user import UserOut
from app.schemas.doctor import DoctorListOut


class AppointmentCreate(BaseModel):
    doctor_id: int
    scheduled_at: datetime
    appointment_type: AppointmentType = AppointmentType.IN_PERSON
    reason: Optional[str] = None
    symptoms: Optional[str] = None


class AppointmentUpdate(BaseModel):
    status: Optional[AppointmentStatus] = None
    notes: Optional[str] = None
    diagnosis: Optional[str] = None
    cancellation_reason: Optional[str] = None


class AppointmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int
    doctor_id: int
    scheduled_at: datetime
    duration_minutes: int
    status: AppointmentStatus
    appointment_type: AppointmentType
    reason: Optional[str] = None
    symptoms: Optional[str] = None
    notes: Optional[str] = None
    diagnosis: Optional[str] = None
    cancellation_reason: Optional[str] = None
    meeting_link: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    patient: UserOut
    doctor: DoctorListOut


class PrescriptionCreate(BaseModel):
    medications: str
    instructions: Optional[str] = None
    follow_up_date: Optional[str] = None


class PrescriptionOut(PrescriptionCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    appointment_id: int
    created_at: datetime


class ReviewCreate(BaseModel):
    appointment_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    doctor_id: int
    patient_id: int
    appointment_id: int
    rating: int
    comment: Optional[str] = None
    created_at: datetime
    patient: UserOut


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    message: str
    type: str
    link: Optional[str] = None
    is_read: bool
    created_at: datetime


class DashboardStats(BaseModel):
    total_appointments: int
    upcoming_appointments: int
    completed_appointments: int
    cancelled_appointments: int
    total_patients: Optional[int] = None
    total_doctors: Optional[int] = None
    total_revenue: Optional[float] = None
    pending_reviews: Optional[int] = None
