
from datetime import datetime, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app
from app.database import SessionLocal
from app.models import User
from app.routers.auth import hash_password, create_access_token

client = TestClient(app)


def create_test_user(role="user"):
    db = SessionLocal()
    email = f"{uuid4().hex}@example.com"

    user = User(
        email=email,
        hashed_password=hash_password("TestPass123!"),
        role=role
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    db.close()

    return {"Authorization": f"Bearer {token}"}


def event_data():
    return {
        "event_code": f"EVT-{uuid4().hex[:8]}",
        "name": "Python Developer Conference",
        "venue": "Hyderabad Convention Centre",
        "category": "Technology",
        "event_date": (datetime.now() + timedelta(days=30)).isoformat(),
        "ticket_price": 500,
        "seats_available": 100
    }


def test_admin_can_create_event():
    headers = create_test_user("admin")

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Python Developer Conference"


def test_regular_user_cannot_create_event():
    headers = create_test_user("user")

    response = client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    assert response.status_code == 403


def test_duplicate_event_code_is_rejected():
    headers = create_test_user("admin")
    data = event_data()

    first = client.post("/api/events", json=data, headers=headers)
    second = client.post("/api/events", json=data, headers=headers)

    assert first.status_code == 201
    assert second.status_code == 400


def test_upcoming_events_can_be_listed():
    headers = create_test_user("admin")

    client.post(
        "/api/events",
        json=event_data(),
        headers=headers
    )

    response = client.get("/api/events")

    assert response.status_code == 200
    assert len(response.json()) >= 1

def test_events_can_be_searched_by_name():
    headers = create_test_user("admin")
    data = event_data()

    client.post("/api/events", json=data, headers=headers)

    response = client.get(
        "/api/events/search",
        params={"name": "Python Developer Conference"}
    )

    assert response.status_code == 200
    assert any(
        event["event_code"] == data["event_code"]
        for event in response.json()
    )


def test_events_can_be_searched_by_venue():
    headers = create_test_user("admin")
    data = event_data()

    client.post("/api/events", json=data, headers=headers)

    response = client.get(
        "/api/events/search",
        params={"venue": "Hyderabad Convention Centre"}
    )

    assert response.status_code == 200
    assert any(
        event["event_code"] == data["event_code"]
        for event in response.json()
    )
def test_events_can_be_searched_by_category():
    headers = create_test_user("admin")
    data = event_data()

    client.post("/api/events", json=data, headers=headers)

    response = client.get(
        "/api/events/search",
        params={"category": "Technology"}
    )

    assert response.status_code == 200
    assert any(
        event["event_code"] == data["event_code"]
        for event in response.json()
    )


def test_events_can_be_filtered_by_price_range():
    headers = create_test_user("admin")
    data = event_data()

    client.post("/api/events", json=data, headers=headers)

    response = client.get(
        "/api/events/search",
        params={"min_price": 400, "max_price": 600}
    )

    assert response.status_code == 200
    assert any(
        event["event_code"] == data["event_code"]
        for event in response.json()
    )
def test_events_can_be_filtered_by_date_range():
    headers = create_test_user("admin")
    data = event_data()

    client.post("/api/events", json=data, headers=headers)

    start_date = (datetime.now() + timedelta(days=20)).isoformat()
    end_date = (datetime.now() + timedelta(days=40)).isoformat()

    response = client.get(
        "/api/events/search",
        params={
            "date_from": start_date,
            "date_to": end_date
        }
    )

    assert response.status_code == 200
    assert any(
        event["event_code"] == data["event_code"]
        for event in response.json()
    )
