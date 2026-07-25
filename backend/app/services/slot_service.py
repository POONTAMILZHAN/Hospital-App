from datetime import datetime, timedelta, date, time
from typing import List

from sqlalchemy.orm import Session

from app.models.doctor import Doctor, DoctorAvailability
from app.models.appointment import Appointment, AppointmentStatus


def generate_slots_for_date(db: Session, doctor: Doctor, target_date: date) -> List[dict]:
    """Generate available time slots for a doctor on a given date."""
    day_of_week = target_date.weekday()

    availabilities = (
        db.query(DoctorAvailability)
        .filter(
            DoctorAvailability.doctor_id == doctor.id,
            DoctorAvailability.day_of_week == day_of_week,
            DoctorAvailability.is_active == True,
        )
        .all()
    )

    if not availabilities:
        return []

    booked_appointments = (
        db.query(Appointment)
        .filter(
            Appointment.doctor_id == doctor.id,
            Appointment.scheduled_at >= datetime.combine(target_date, time.min),
            Appointment.scheduled_at < datetime.combine(target_date + timedelta(days=1), time.min),
            Appointment.status.in_([AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING]),
        )
        .all()
    )
    booked_times = {a.scheduled_at for a in booked_appointments}

    slots = []
    now = datetime.utcnow()
    slot_duration = timedelta(minutes=doctor.slot_duration_minutes)

    for avail in availabilities:
        current = datetime.combine(target_date, avail.start_time)
        end = datetime.combine(target_date, avail.end_time)

        while current + slot_duration <= end:
            is_past = current < now
            is_booked = current in booked_times
            slots.append({
                "start": current.isoformat(),
                "end": (current + slot_duration).isoformat(),
                "available": not is_booked and not is_past,
            })
            current += slot_duration

    return slots


def is_slot_available(db: Session, doctor: Doctor, scheduled_at: datetime) -> bool:
    """Check if the exact slot is available for booking."""
    day_of_week = scheduled_at.weekday()
    slot_time = scheduled_at.time()

    availability = (
        db.query(DoctorAvailability)
        .filter(
            DoctorAvailability.doctor_id == doctor.id,
            DoctorAvailability.day_of_week == day_of_week,
            DoctorAvailability.is_active == True,
            DoctorAvailability.start_time <= slot_time,
            DoctorAvailability.end_time > slot_time,
        )
        .first()
    )

    if not availability:
        return False

    slot_duration = timedelta(minutes=doctor.slot_duration_minutes)
    conflict = (
        db.query(Appointment)
        .filter(
            Appointment.doctor_id == doctor.id,
            Appointment.scheduled_at == scheduled_at,
            Appointment.status.in_([AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING]),
        )
        .first()
    )

    return conflict is None
