
from app.models import User, Event, Booking


def test_user_model_has_required_fields():
    assert hasattr(User, "email")
    assert hasattr(User, "hashed_password")
    assert hasattr(User, "role")


def test_event_model_has_required_fields():
    assert hasattr(Event, "event_code")
    assert hasattr(Event, "name")
    assert hasattr(Event, "venue")
    assert hasattr(Event, "category")
    assert hasattr(Event, "event_date")
    assert hasattr(Event, "ticket_price")
    assert hasattr(Event, "seats_available")


def test_booking_model_has_required_fields():
    assert hasattr(Booking, "user_id")
    assert hasattr(Booking, "event_id")
    assert hasattr(Booking, "tickets")
    assert hasattr(Booking, "total_price")
    assert hasattr(Booking, "status")
