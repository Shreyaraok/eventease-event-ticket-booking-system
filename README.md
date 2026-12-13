\# EventEase – Event Ticket Booking System



\## Project Overview

EventEase is a web-based event ticket booking system. Users can register, log in, browse upcoming events, search and filter events, book tickets, view their bookings, and cancel bookings. Administrators can create, update, and delete events and manage available seats.



\## Technologies Used



\*\*Backend\*\*

\- Python

\- FastAPI

\- SQLite

\- SQLAlchemy

\- JWT Authentication

\- Pytest



\*\*Frontend\*\*

\- React

\- JavaScript

\- Tailwind CSS

\- Vite



\## Features



\### User Features

\- User registration and login

\- JWT-based authentication

\- View upcoming events

\- Search events by name, venue, and category

\- Filter events by date and ticket price

\- Book one or more tickets

\- View personal booking history

\- Cancel bookings

\- Automatic seat restoration after cancellation



\### Administrator Features

\- Create events

\- Update event details

\- Delete events without bookings

\- Prevent deletion of events that have booking records

\- Add available seats



\### Booking Rules

\- Users cannot book more tickets than the available seats.

\- Ticket bookings reduce available seats.

\- Cancellation restores the booked seats.

\- A booking cannot be cancelled more than once.

\- Users can access only their own bookings.

\- Bookings preserve the ticket price at the time of booking.



\## Project Structure



```text

event-ticket-booking-system/

├── backend/

│   ├── app/

│   ├── tests/

│   └── create\_admin.py

├── frontend/

│   └── src/

├── prompts/

├── screenshots/

└── README.md

```



\## How to Run the Project



\### Backend Setup



Open PowerShell and navigate to the backend folder:



```powershell

cd backend

```



Create and activate the virtual environment if it does not already exist:



```powershell

py -3.12 -m venv .venv

```



Install the backend dependencies listed in `requirements.txt`:



```powershell

.\\.venv\\Scripts\\python.exe -m pip install -r requirements.txt

```



Start the backend server:



```powershell

.\\.venv\\Scripts\\python.exe -m uvicorn app.main:app --reload

```



Backend API: `http://127.0.0.1:8000`



API documentation: `http://127.0.0.1:8000/docs`



\### Frontend Setup



Open a second PowerShell window:



```powershell

cd frontend

npm.cmd install

npm.cmd run dev

```



Frontend application: `http://localhost:5173`



\## Running Backend Tests



From the backend folder, run:



```powershell

.\\.venv\\Scripts\\python.exe -m pytest -v

```



\*\*Latest test result:\*\* 28 tests passed.



\## AI Usage



AI assistance was used during development to understand requirements, plan the application, troubleshoot errors, write and improve code, and develop test cases.



I reviewed and tested the implementation, fixed issues during development, and used the application to verify the main user and administrator workflows. The full AI conversation history is provided separately in the `prompts` folder.
