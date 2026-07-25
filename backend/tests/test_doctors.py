def test_list_doctors_public(client, sample_doctor):
    response = client.get("/api/v1/doctors")
    assert response.status_code == 200
    doctors = response.json()
    assert len(doctors) == 1
    assert doctors[0]["specialty"] == "General Physician"


def test_search_doctors_by_specialty(client, sample_doctor):
    response = client.get("/api/v1/doctors?specialty=General")
    assert response.status_code == 200
    assert len(response.json()) == 1

    response = client.get("/api/v1/doctors?specialty=Neurology")
    assert response.status_code == 200
    assert len(response.json()) == 0


def test_get_doctor_by_id(client, sample_doctor):
    response = client.get(f"/api/v1/doctors/{sample_doctor.id}")
    assert response.status_code == 200
    assert response.json()["id"] == sample_doctor.id


def test_get_doctor_not_found(client):
    response = client.get("/api/v1/doctors/9999")
    assert response.status_code == 404


def test_admin_can_create_doctor(client, admin_token):
    response = client.post(
        "/api/v1/doctors",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "email": "newdoc@test.com",
            "password": "docpass123",
            "full_name": "Dr. New",
            "specialty": "Cardiology",
            "qualification": "MD",
            "experience_years": 3,
            "consultation_fee": 90.0,
        },
    )
    assert response.status_code == 201
    assert response.json()["specialty"] == "Cardiology"


def test_non_admin_cannot_create_doctor(client, patient_token):
    response = client.post(
        "/api/v1/doctors",
        headers={"Authorization": f"Bearer {patient_token}"},
        json={
            "email": "newdoc@test.com",
            "password": "docpass123",
            "full_name": "Dr. New",
            "specialty": "Cardiology",
            "qualification": "MD",
        },
    )
    assert response.status_code == 403


def test_doctor_slots_returns_availability(client, sample_doctor):
    from datetime import datetime, timedelta
    tomorrow = (datetime.utcnow() + timedelta(days=1)).date().isoformat()
    response = client.get(f"/api/v1/doctors/{sample_doctor.id}/slots?target_date={tomorrow}")
    assert response.status_code == 200
    data = response.json()
    assert data["doctor_id"] == sample_doctor.id
    assert len(data["slots"]) > 0


def test_slots_rejects_past_date(client, sample_doctor):
    response = client.get(f"/api/v1/doctors/{sample_doctor.id}/slots?target_date=2020-01-01")
    assert response.status_code == 400
