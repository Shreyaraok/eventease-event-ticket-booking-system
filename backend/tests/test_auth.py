
from uuid import uuid4
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_user_registration():
    email = f"user_{uuid4().hex[:8]}@example.com"

    response = client.post(
        "/api/auth/register",
        json={"email": email, "password": "StrongPass123!"}
    )

    assert response.status_code == 201
    assert response.json()["email"] == email


def test_user_login():
    email = f"user_{uuid4().hex[:8]}@example.com"
    password = "StrongPass123!"

    client.post(
        "/api/auth/register",
        json={"email": email, "password": password}
    )

    response = client.post(
        "/api/auth/login",
        data={"username": email, "password": password}
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_duplicate_registration_is_rejected():
    email = f"user_{uuid4().hex[:8]}@example.com"
    data = {"email": email, "password": "StrongPass123!"}

    client.post("/api/auth/register", json=data)
    response = client.post("/api/auth/register", json=data)

    assert response.status_code == 400


def test_login_with_wrong_password_is_rejected():
    email = f"user_{uuid4().hex[:8]}@example.com"

    client.post(
        "/api/auth/register",
        json={"email": email, "password": "StrongPass123!"}
    )

    response = client.post(
        "/api/auth/login",
        data={"username": email, "password": "WrongPass123!"}
    )

    assert response.status_code == 401
