"""Seed the database with sample doctors, admin and a demo patient."""
from datetime import time

from app.database import Base, engine, SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.doctor import Doctor, DoctorAvailability


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    if db.query(User).first():
        print("Database already seeded. Skipping.")
        db.close()
        return

    admin = User(
        email="admin@medicare.com",
        hashed_password=hash_password("admin123"),
        full_name="System Admin",
        phone="+1-555-0100",
        role=UserRole.ADMIN,
    )
    db.add(admin)

    patient = User(
        email="patient@demo.com",
        hashed_password=hash_password("patient123"),
        full_name="John Doe",
        phone="+1-555-0200",
        role=UserRole.PATIENT,
        date_of_birth="1990-05-15",
        gender="male",
        blood_group="O+",
        address="123 Main Street, Springfield",
    )
    db.add(patient)

    doctors_data = [
        {
            "email": "sarah.chen@medicare.com",
            "name": "Dr. Sarah Chen",
            "phone": "+1-555-0301",
            "specialty": "Cardiology",
            "qualification": "MD, MBBS, DM Cardiology",
            "experience": 12,
            "fee": 150.0,
            "bio": "Board-certified cardiologist specializing in preventive cardiology and interventional procedures.",
            "languages": "English, Mandarin",
            "rating": 4.8,
        },
        {
            "email": "michael.rivera@medicare.com",
            "name": "Dr. Michael Rivera",
            "phone": "+1-555-0302",
            "specialty": "Dermatology",
            "qualification": "MD, MBBS, MD Dermatology",
            "experience": 8,
            "fee": 120.0,
            "bio": "Dermatologist with expertise in skin cancer screening, cosmetic dermatology and pediatric skin conditions.",
            "languages": "English, Spanish",
            "rating": 4.7,
        },
        {
            "email": "priya.sharma@medicare.com",
            "name": "Dr. Priya Sharma",
            "phone": "+1-555-0303",
            "specialty": "Pediatrics",
            "qualification": "MD, MBBS, MD Pediatrics",
            "experience": 10,
            "fee": 100.0,
            "bio": "Compassionate pediatrician focused on child development, immunizations, and pediatric emergencies.",
            "languages": "English, Hindi, Tamil",
            "rating": 4.9,
        },
        {
            "email": "james.oconnell@medicare.com",
            "name": "Dr. James O'Connell",
            "phone": "+1-555-0304",
            "specialty": "Orthopedics",
            "qualification": "MS Orthopedics, MBBS, Fellowship in Joint Replacement",
            "experience": 15,
            "fee": 180.0,
            "bio": "Orthopedic surgeon specializing in sports injuries, joint replacements, and arthroscopic surgery.",
            "languages": "English",
            "rating": 4.6,
        },
        {
            "email": "aisha.hassan@medicare.com",
            "name": "Dr. Aisha Hassan",
            "phone": "+1-555-0305",
            "specialty": "Neurology",
            "qualification": "MD, DM Neurology",
            "experience": 11,
            "fee": 200.0,
            "bio": "Neurologist with focus on stroke management, epilepsy and movement disorders.",
            "languages": "English, Arabic",
            "rating": 4.8,
        },
        {
            "email": "thomas.becker@medicare.com",
            "name": "Dr. Thomas Becker",
            "phone": "+1-555-0306",
            "specialty": "General Physician",
            "qualification": "MD, MBBS",
            "experience": 6,
            "fee": 80.0,
            "bio": "Family physician providing comprehensive primary care for patients of all ages.",
            "languages": "English, German",
            "rating": 4.5,
        },
        {
            "email": "elena.rossi@medicare.com",
            "name": "Dr. Elena Rossi",
            "phone": "+1-555-0307",
            "specialty": "Psychiatry",
            "qualification": "MD Psychiatry, MBBS",
            "experience": 9,
            "fee": 140.0,
            "bio": "Psychiatrist specializing in anxiety disorders, depression and cognitive behavioral therapy.",
            "languages": "English, Italian, French",
            "rating": 4.9,
        },
        {
            "email": "david.wong@medicare.com",
            "name": "Dr. David Wong",
            "phone": "+1-555-0308",
            "specialty": "ENT",
            "qualification": "MS ENT, MBBS",
            "experience": 7,
            "fee": 110.0,
            "bio": "Ear, nose and throat specialist with expertise in sinus surgery and hearing disorders.",
            "languages": "English, Cantonese",
            "rating": 4.6,
        },
    ]

    for d in doctors_data:
        user = User(
            email=d["email"],
            hashed_password=hash_password("doctor123"),
            full_name=d["name"],
            phone=d["phone"],
            role=UserRole.DOCTOR,
        )
        db.add(user)
        db.flush()

        doctor = Doctor(
            user_id=user.id,
            specialty=d["specialty"],
            qualification=d["qualification"],
            experience_years=d["experience"],
            consultation_fee=d["fee"],
            bio=d["bio"],
            languages=d["languages"],
            rating=d["rating"],
            total_reviews=0,
            slot_duration_minutes=30,
        )
        db.add(doctor)
        db.flush()

        for day in range(0, 5):
            db.add(DoctorAvailability(
                doctor_id=doctor.id,
                day_of_week=day,
                start_time=time(9, 0),
                end_time=time(13, 0),
            ))
            db.add(DoctorAvailability(
                doctor_id=doctor.id,
                day_of_week=day,
                start_time=time(14, 0),
                end_time=time(18, 0),
            ))
        db.add(DoctorAvailability(
            doctor_id=doctor.id,
            day_of_week=5,
            start_time=time(10, 0),
            end_time=time(14, 0),
        ))

    db.commit()
    db.close()
    print("Database seeded successfully.")
    print("\nDemo credentials:")
    print("  Admin:   admin@medicare.com / admin123")
    print("  Patient: patient@demo.com / patient123")
    print("  Doctor:  sarah.chen@medicare.com / doctor123 (any doctor uses doctor123)")


if __name__ == "__main__":
    seed()
