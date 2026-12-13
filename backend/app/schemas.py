
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    role: str


class EventCreate(BaseModel):
    event_code: str
    name: str
    venue: str
    category: str
    event_date: datetime
    ticket_price: float = Field(ge=0)
    seats_available: int = Field(ge=0)


class EventUpdate(BaseModel):
    event_code: str | None = None
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    event_date: datetime | None = None
    ticket_price: float | None = Field(default=None, ge=0)
    seats_available: int | None = Field(default=None, ge=0)


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_date: datetime
    ticket_price: float
    seats_available: int

class BookingCreate(BaseModel):
    tickets: int = Field(gt=0)


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: float
    booking_time: datetime
    status: str
class AddSeatsRequest(BaseModel):
    seats: int = Field(gt=0)