from datetime import datetime, timedelta
from tests.conftest import next_weekday_at


def _book(client, token, doctor_id, scheduled_at):
    return client.post(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "doctor_id": doctor_id,
            "scheduled_at": scheduled_at.isoformat(),
            "reason": "Regular checkup",
        },
    )


def test_patient_books_appointment(client, patient_token, sample_doctor):
    slot = next_weekday_at(10, 0)
    response = _book(client, patient_token, sample_doctor.id, slot)
    assert response.status_code == 201, response.text
    data = response.json()
    assert data["doctor_id"] == sample_doctor.id
    assert data["status"] == "confirmed"


def test_cannot_book_in_past(client, patient_token, sample_doctor):
    past = datetime.utcnow() - timedelta(days=1)
    response = _book(client, patient_token, sample_doctor.id, past)
    assert response.status_code == 400


def test_cannot_double_book_same_slot(client, patient_token, sample_doctor):
    slot = next_weekday_at(11, 0)
    r1 = _book(client, patient_token, sample_doctor.id, slot)
    assert r1.status_code == 201
    r2 = _book(client, patient_token, sample_doctor.id, slot)
    assert r2.status_code == 409


def test_cannot_book_outside_availability(client, patient_token, sample_doctor):
    slot = next_weekday_at(3, 0)
    response = _book(client, patient_token, sample_doctor.id, slot)
    assert response.status_code == 409


def test_doctor_cannot_book(client, doctor_token, sample_doctor):
    slot = next_weekday_at(10, 0)
    response = _book(client, doctor_token, sample_doctor.id, slot)
    assert response.status_code == 403


def test_patient_lists_own_appointments(client, patient_token, sample_doctor):
    slot = next_weekday_at(14, 0)
    _book(client, patient_token, sample_doctor.id, slot)

    response = client.get(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {patient_token}"},
    )
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_patient_cancels_appointment(client, patient_token, sample_doctor):
    slot = next_weekday_at(15, 0)
    booking = _book(client, patient_token, sample_doctor.id, slot).json()

    response = client.delete(
        f"/api/v1/appointments/{booking['id']}",
        headers={"Authorization": f"Bearer {patient_token}"},
    )
    assert response.status_code == 204


def test_doctor_marks_appointment_completed(client, patient_token, doctor_token, sample_doctor):
    slot = next_weekday_at(16, 0)
    booking = _book(client, patient_token, sample_doctor.id, slot).json()

    response = client.patch(
        f"/api/v1/appointments/{booking['id']}",
        headers={"Authorization": f"Bearer {doctor_token}"},
        json={"status": "completed", "notes": "Patient recovering well", "diagnosis": "Common cold"},
    )
    assert response.status_code == 200
    assert response.json()["status"] == "completed"
    assert response.json()["diagnosis"] == "Common cold"


def test_patient_cannot_edit_clinical_notes(client, patient_token, sample_doctor):
    slot = next_weekday_at(9, 30)
    booking = _book(client, patient_token, sample_doctor.id, slot).json()

    response = client.patch(
        f"/api/v1/appointments/{booking['id']}",
        headers={"Authorization": f"Bearer {patient_token}"},
        json={"diagnosis": "Self-diagnosis"},
    )
    assert response.status_code == 403


def test_cannot_change_status_of_completed(client, patient_token, doctor_token, sample_doctor):
    slot = next_weekday_at(12, 0)
    booking = _book(client, patient_token, sample_doctor.id, slot).json()

    client.patch(
        f"/api/v1/appointments/{booking['id']}",
        headers={"Authorization": f"Bearer {doctor_token}"},
        json={"status": "completed"},
    )
    response = client.patch(
        f"/api/v1/appointments/{booking['id']}",
        headers={"Authorization": f"Bearer {doctor_token}"},
        json={"status": "cancelled"},
    )
    assert response.status_code == 400
