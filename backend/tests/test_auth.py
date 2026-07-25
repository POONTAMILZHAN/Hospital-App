def test_signup_creates_patient(client):
    response = client.post("/api/v1/auth/signup", json={
        "email": "new@test.com",
        "password": "secret123",
        "full_name": "New User",
        "role": "patient",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == "new@test.com"
    assert data["user"]["role"] == "patient"
    assert "access_token" in data


def test_signup_rejects_duplicate_email(client, sample_patient):
    response = client.post("/api/v1/auth/signup", json={
        "email": sample_patient.email,
        "password": "secret123",
        "full_name": "Dupe",
    })
    assert response.status_code == 400


def test_signup_rejects_admin_role(client):
    response = client.post("/api/v1/auth/signup", json={
        "email": "sneaky@test.com",
        "password": "secret123",
        "full_name": "Sneaky",
        "role": "admin",
    })
    assert response.status_code == 403


def test_login_success(client, sample_patient):
    response = client.post("/api/v1/auth/login", json={
        "email": sample_patient.email,
        "password": "password123",
    })
    assert response.status_code == 200
    assert response.json()["user"]["email"] == sample_patient.email


def test_login_wrong_password(client, sample_patient):
    response = client.post("/api/v1/auth/login", json={
        "email": sample_patient.email,
        "password": "wrongpass",
    })
    assert response.status_code == 401


def test_me_requires_token(client):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_me_returns_current_user(client, patient_token, sample_patient):
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {patient_token}"},
    )
    assert response.status_code == 200
    assert response.json()["email"] == sample_patient.email


def test_update_me(client, patient_token):
    response = client.patch(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {patient_token}"},
        json={"phone": "+1-999-0000", "blood_group": "B+"},
    )
    assert response.status_code == 200
    assert response.json()["phone"] == "+1-999-0000"
    assert response.json()["blood_group"] == "B+"
