import os
import sys
from datetime import time, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.database import Base, get_db
from app.models.user import User, UserRole
from app.models.doctor import Doctor, DoctorAvailability
from app.core.security import hash_password


TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def sample_patient(db_session):
    user = User(
        email="testpatient@test.com",
        hashed_password=hash_password("password123"),
        full_name="Test Patient",
        role=UserRole.PATIENT,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def sample_admin(db_session):
    user = User(
        email="testadmin@test.com",
        hashed_password=hash_password("admin123"),
        full_name="Test Admin",
        role=UserRole.ADMIN,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def sample_doctor(db_session):
    user = User(
        email="testdoctor@test.com",
        hashed_password=hash_password("doctor123"),
        full_name="Dr. Test",
        role=UserRole.DOCTOR,
    )
    db_session.add(user)
    db_session.flush()

    doctor = Doctor(
        user_id=user.id,
        specialty="General Physician",
        qualification="MBBS, MD",
        experience_years=5,
        consultation_fee=100.0,
        slot_duration_minutes=30,
    )
    db_session.add(doctor)
    db_session.flush()

    for day in range(7):
        db_session.add(DoctorAvailability(
            doctor_id=doctor.id,
            day_of_week=day,
            start_time=time(9, 0),
            end_time=time(17, 0),
        ))
    db_session.commit()
    db_session.refresh(doctor)
    return doctor


def _login(client, email, password):
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


@pytest.fixture
def patient_token(client, sample_patient):
    return _login(client, sample_patient.email, "password123")


@pytest.fixture
def admin_token(client, sample_admin):
    return _login(client, sample_admin.email, "admin123")


@pytest.fixture
def doctor_token(client, sample_doctor, db_session):
    doctor_user = sample_doctor.user
    return _login(client, doctor_user.email, "doctor123")


def next_weekday_at(hour: int = 10, minute: int = 0) -> datetime:
    """Return the next weekday date at a given time (avoids weekend edge cases)."""
    dt = datetime.utcnow().replace(hour=hour, minute=minute, second=0, microsecond=0) + timedelta(days=1)
    while dt.weekday() > 4:
        dt += timedelta(days=1)
    return dt
