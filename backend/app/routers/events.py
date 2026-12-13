
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_admin_user, get_current_user
from app.models import Event, Booking, User
from app.schemas import (
    EventCreate,
    EventUpdate,
    EventResponse,
    BookingCreate,
    BookingResponse,
    AddSeatsRequest
)

router = APIRouter(prefix="/api/events", tags=["Events"])



@router.post("", response_model=EventResponse, status_code=201)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    existing = db.query(Event).filter(
        Event.event_code == event_data.event_code
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Event code already exists"
        )

    event = Event(**event_data.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)

    return event


@router.get("", response_model=list[EventResponse])
def list_events(db: Session = Depends(get_db)):
    return (
        db.query(Event)
        .filter(Event.event_date >= datetime.now())
        .order_by(Event.event_date)
        .all()
    )


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(Event).filter(Event.event_date >= datetime.now())

    if name:
        query = query.filter(Event.name.ilike(f"%{name}%"))
    if venue:
        query = query.filter(Event.venue.ilike(f"%{venue}%"))
    if category:
        query = query.filter(Event.category.ilike(f"%{category}%"))
    if date_from:
        query = query.filter(Event.event_date >= date_from)
    if date_to:
        query = query.filter(Event.event_date <= date_to)
    if min_price is not None:
        query = query.filter(Event.ticket_price >= min_price)
    if max_price is not None:
        query = query.filter(Event.ticket_price <= max_price)

    return query.order_by(Event.event_date).all()


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    updates = event_data.model_dump(exclude_unset=True)

    if "event_code" in updates:
        duplicate = db.query(Event).filter(
            Event.event_code == updates["event_code"],
            Event.id != event_id
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail="Event code already exists"
            )

    for field, value in updates.items():
        setattr(event, field, value)

    db.commit()
    db.refresh(event)

    return event


@router.delete("/{event_id}", status_code=204)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    existing_bookings = db.query(Booking).filter(
        Booking.event_id == event_id
    ).first()

    if existing_bookings:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete an event that has bookings"
        )

    db.delete(event)
    db.commit()

    return None


@router.post("/{event_id}/book", response_model=BookingResponse, status_code=201)
def book_tickets(
    event_id: int,
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if event.event_date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cannot book tickets for a past event"
        )

    if booking_data.tickets > event.seats_available:
        raise HTTPException(
            status_code=400,
            detail="Not enough seats available"
        )

    total_price = booking_data.tickets * event.ticket_price

    booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        tickets=booking_data.tickets,
        total_price=total_price,
        status="confirmed"
    )

    event.seats_available -= booking_data.tickets

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking
@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_event_seats(
    event_id: int,
    seat_data: AddSeatsRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    event.seats_available += seat_data.seats

    db.commit()
    db.refresh(event)

    return event
