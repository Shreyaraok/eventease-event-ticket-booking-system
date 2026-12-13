
from datetime import datetime, timedelta
from uuid import uuid4

from app.models import User, Event
from app.routers.auth import hash_password, create_access_token
from app.main import app
from app.database import SessionLocal
from fastapi.testclient import TestClient

client = TestClient(app)


def setup_user_and_event():
    db = SessionLocal()

    unique_id = uuid4().hex[:8]

    user = User(
        email=f"bookinguser_{unique_id}@example.com",
        hashed_password=hash_password("password123"),
        role="user"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    event = Event(
        event_code=f"BOOK{unique_id}",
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

    token = create_access_token(user.id)
    event_id = event.id

    db.close()

    return token, event_id


def test_user_can_book_tickets():
    token, event_id = setup_user_and_event()

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 2},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 201
    assert response.json()["tickets"] == 2
    assert response.json()["total_price"] == 1000


def test_booking_reduces_available_seats():
    token, event_id = setup_user_and_event()

    client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {token}"}
    )

    db = SessionLocal()
    event = db.query(Event).filter(Event.id == event_id).first()

    assert event.seats_available == 7
    db.close()


def test_booking_more_tickets_than_available_is_rejected():
    token, event_id = setup_user_and_event()

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 11},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 400

def test_user_can_view_own_bookings():
    token, event_id = setup_user_and_event()

    client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 2},
        headers={"Authorization": f"Bearer {token}"}
    )

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["tickets"] == 2


def test_user_can_cancel_booking_and_restore_seats():
    token, event_id = setup_user_and_event()
    headers = {"Authorization": f"Bearer {token}"}

    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 2},
        headers=headers
    )

    booking_id = booking_response.json()["id"]

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    db = SessionLocal()
    event = db.query(Event).filter(Event.id == event_id).first()
    assert event.seats_available == 10
    db.close()


def test_booking_cannot_be_cancelled_twice():
    token, event_id = setup_user_and_event()
    headers = {"Authorization": f"Bearer {token}"}

    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 1},
        headers=headers
    )

    booking_id = booking_response.json()["id"]

    client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers=headers
    )

    assert response.status_code == 400
