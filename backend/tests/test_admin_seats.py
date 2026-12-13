
from datetime import datetime, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.main import app
from app.models import User, Event
from app.routers.auth import hash_password, create_access_token

client = TestClient(app)


def setup_admin_and_event():
    db = SessionLocal()
    unique_id = uuid4().hex[:8]

    admin = User(
        email=f"admin_{unique_id}@example.com",
        hashed_password=hash_password("password123"),
        role="admin"
    )

    db.add(admin)
    db.commit()
    db.refresh(admin)

    event = Event(
        event_code=f"SEAT{unique_id}",
        name="Python Workshop",
        venue="Hyderabad",
        category="Technology",
        event_date=datetime.now() + timedelta(days=10),
        ticket_price=500,
        seats_available=10
    )

    db.add(event)
    db.commit()
    db.refresh(event)

    token = create_access_token(admin.id)
    event_id = event.id
    db.close()

    return token, event_id


def test_admin_can_add_seats():
    token, event_id = setup_admin_and_event()

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 5},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 15


def test_adding_zero_seats_is_rejected():
    token, event_id = setup_admin_and_event()

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 0},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 422
