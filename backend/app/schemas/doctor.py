from datetime import time, datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict

from app.schemas.user import UserOut


class DoctorAvailabilityBase(BaseModel):
    day_of_week: int = Field(..., ge=0, le=6)
    start_time: time
    end_time: time
    is_active: bool = True


class DoctorAvailabilityCreate(DoctorAvailabilityBase):
    pass


class DoctorAvailabilityOut(DoctorAvailabilityBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    doctor_id: int


class DoctorProfileBase(BaseModel):
    specialty: str
    qualification: str
    experience_years: int = 0
    consultation_fee: float = 0.0
    bio: Optional[str] = None
    license_number: Optional[str] = None
    languages: Optional[str] = None
    slot_duration_minutes: int = 30


class DoctorCreate(DoctorProfileBase):
    email: str
    password: str = Field(..., min_length=6)
    full_name: str
    phone: Optional[str] = None


class DoctorUpdate(BaseModel):
    specialty: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    consultation_fee: Optional[float] = None
    bio: Optional[str] = None
    languages: Optional[str] = None
    slot_duration_minutes: Optional[int] = None


class DoctorOut(DoctorProfileBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    rating: float
    total_reviews: int
    is_verified: bool
    created_at: datetime
    user: UserOut
    availability: List[DoctorAvailabilityOut] = []


class DoctorListOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    specialty: str
    qualification: str
    experience_years: int
    consultation_fee: float
    bio: Optional[str] = None
    languages: Optional[str] = None
    rating: float
    total_reviews: int
    user: UserOut


class TimeSlot(BaseModel):
    start: datetime
    end: datetime
    available: bool
