
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [activeTab, setActiveTab] = useState("events");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
const [venueFilter, setVenueFilter] = useState("");
const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");
const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(
    localStorage.getItem("access_token") || ""
  );
  const [loginMessage, setLoginMessage] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
const [registerEmail, setRegisterEmail] = useState("");
const [registerPassword, setRegisterPassword] = useState("");
const [registerMessage, setRegisterMessage] = useState("");
const [registerLoading, setRegisterLoading] = useState(false);

  const [ticketCounts, setTicketCounts] = useState({});
  const [bookingMessage, setBookingMessage] = useState("");
  const [eventCode, setEventCode] = useState("");
const [eventName, setEventName] = useState("");
const [eventVenue, setEventVenue] = useState("");
const [eventCategory, setEventCategory] = useState("");
const [eventDate, setEventDate] = useState("");
const [eventPrice, setEventPrice] = useState("");
const [eventSeats, setEventSeats] = useState("");
const [adminMessage, setAdminMessage] = useState("");
const [adminLoading, setAdminLoading] = useState(false);
const [editingEventId, setEditingEventId] = useState(null);
  const loadEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events`);
      if (!response.ok) throw new Error("Unable to load events");
      const data = await response.json();
      setEvents(data);
      setError("");
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/bookings/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) throw new Error("Unable to load bookings");

      const data = await response.json();
      setBookings(data);
    } catch {
      setBookingMessage("Could not load your bookings.");
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (token) loadBookings();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginMessage("");
    setLoginLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      localStorage.setItem("access_token", data.access_token);
      setToken(data.access_token);
      setPassword("");
      setLoginMessage("Login successful!");
      setActiveTab("events");
    } catch (err) {
      setLoginMessage(err.message);
    } finally {
      setLoginLoading(false);
    }
  };
const handleRegister = async (e) => {
  e.preventDefault();
  setRegisterMessage("");
  setRegisterLoading(true);

  try {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: registerEmail,
        password: registerPassword,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Registration failed");
    }

    setRegisterMessage("Registration successful! Please log in.");
    setRegisterEmail("");
    setRegisterPassword("");
  } catch (err) {
    setRegisterMessage(err.message);
  } finally {
    setRegisterLoading(false);
  }
};

const handleCreateEvent = async (e) => {
  e.preventDefault();
  setAdminMessage("");
  setAdminLoading(true);

  try {
    const response = await fetch(`${API_URL}/api/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        event_code: eventCode,
        name: eventName,
        venue: eventVenue,
        category: eventCategory,
        event_date: eventDate,
        ticket_price: Number(eventPrice),
        seats_available: Number(eventSeats),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not create event");
    }

    setAdminMessage("Event created successfully!");

    setEventCode("");
    setEventName("");
    setEventVenue("");
    setEventCategory("");
    setEventDate("");
    setEventPrice("");
    setEventSeats("");

    await loadEvents();
  } catch (err) {
    setAdminMessage(err.message);
  } finally {
    setAdminLoading(false);
  }
};
const handleUpdateEvent = async (e) => {
  e.preventDefault();
  setAdminMessage("");
  setAdminLoading(true);

  try {
    const response = await fetch(
      `${API_URL}/api/events/${editingEventId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event_code: eventCode,
          name: eventName,
          venue: eventVenue,
          category: eventCategory,
          event_date: eventDate,
          ticket_price: Number(eventPrice),
          seats_available: Number(eventSeats),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not update event");
    }

    setAdminMessage("Event updated successfully!");
    setEditingEventId(null);
    setEventCode("");
    setEventName("");
    setEventVenue("");
    setEventCategory("");
    setEventDate("");
    setEventPrice("");
    setEventSeats("");

    await loadEvents();
  } catch (err) {
    setAdminMessage(err.message);
  } finally {
    setAdminLoading(false);
  }
};
const handleDeleteEvent = async (eventId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this event?"
  );

  if (!confirmed) return;

  setAdminMessage("");
  setAdminLoading(true);

  try {
    const response = await fetch(
      `${API_URL}/api/events/${eventId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Could not delete event");
    }

    setAdminMessage("Event deleted successfully!");
    await loadEvents();
  } catch (err) {
    setAdminMessage(err.message);
  } finally {
    setAdminLoading(false);
  }
};
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setToken("");
    setBookings([]);
    setEmail("");
    setPassword("");
    setLoginMessage("You have been logged out.");
    setActiveTab("events");
  };

  const handleBooking = async (eventId) => {
    if (!token) {
      setActiveTab("login");
      setBookingMessage("Please log in before booking tickets.");
      return;
    }

    const tickets = Number(ticketCounts[eventId] || 1);

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingMessage("Please enter a valid ticket quantity.");
      return;
    }

    try {
      setBookingMessage("Processing your booking...");

      const response = await fetch(
        `${API_URL}/api/events/${eventId}/book`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ tickets }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Booking failed");
      }

      setBookingMessage(
        `Booking successful! Your booking ID is ${data.id}.`
      );

      await loadEvents();
      await loadBookings();
    } catch (err) {
      setBookingMessage(err.message);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Cancellation failed");
      }

      setBookingMessage("Booking cancelled successfully.");
      await loadBookings();
      await loadEvents();
    } catch (err) {
      setBookingMessage(err.message);
    }
  };


const filteredEvents = events.filter((event) => {
  const matchesName = event.name
    ?.toLowerCase()
    .includes(search.toLowerCase());

  const matchesCategory =
    !categoryFilter ||
    event.category?.toLowerCase().includes(categoryFilter.toLowerCase());

  const matchesVenue =
    !venueFilter ||
    event.venue?.toLowerCase().includes(venueFilter.toLowerCase());

  const matchesMinPrice =
    minPrice === "" || event.ticket_price >= Number(minPrice);

  const matchesMaxPrice =
    maxPrice === "" || event.ticket_price <= Number(maxPrice);

  const eventDate = event.event_date?.slice(0, 10);

  const matchesStartDate =
    !startDate || eventDate >= startDate;

  const matchesEndDate =
    !endDate || eventDate <= endDate;

  return (
    matchesName &&
    matchesCategory &&
    matchesVenue &&
    matchesMinPrice &&
    matchesMaxPrice &&
    matchesStartDate &&
    matchesEndDate
  );
});
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">EventEase</h1>

          <nav className="flex gap-6 items-center">
            <button onClick={() => setActiveTab("events")}>Events</button>
            <button onClick={() => setActiveTab("bookings")}>My Bookings</button>
{token && (
  <button
    onClick={() => setActiveTab("admin")}
    className="text-indigo-600 font-semibold"
  >
    Admin
  </button>
)}

  {token ? (
  <button onClick={handleLogout} className="text-red-600">
    Logout
  </button>
) : (
  <>
    <button onClick={() => setActiveTab("login")}>Login</button>
    <button onClick={() => setActiveTab("register")}>Register</button>
  </>
)}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {activeTab === "events" && (
          <>
            <section className="mb-10">
              <h2 className="text-4xl font-bold text-slate-900 mb-3">
                Discover Amazing Events
              </h2>
              <p className="text-slate-500 text-lg">
                Find events, book your tickets and make memories.
              </p>
            </section>

            <section className="bg-white p-6 rounded-xl shadow-sm mb-8">
              <label className="block font-semibold mb-3">
                Search for events
              </label>
             <input
  type="text"
  placeholder="Search by event name..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full border border-slate-300 rounded-lg px-4 py-3"
/>

<div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
  <input
    type="text"
    placeholder="Filter by category"
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
    className="border rounded-lg p-2"
  />

  <input
    type="text"
    placeholder="Filter by venue"
    value={venueFilter}
    onChange={(e) => setVenueFilter(e.target.value)}
    className="border rounded-lg p-2"
  />

  <input
    type="number"
    placeholder="Minimum price"
    value={minPrice}
    onChange={(e) => setMinPrice(e.target.value)}
    className="border rounded-lg p-2"
  />

  <input
    type="number"
    placeholder="Maximum price"
    value={maxPrice}
    onChange={(e) => setMaxPrice(e.target.value)}
    className="border rounded-lg p-2"
  />

  <input
    type="date"
    value={startDate}
    onChange={(e) => setStartDate(e.target.value)}
    className="border rounded-lg p-2"
  />

  <input
    type="date"
    value={endDate}
    onChange={(e) => setEndDate(e.target.value)}
    className="border rounded-lg p-2"
  />
</div>

            </section>

            {bookingMessage && (
              <p className="mb-5 text-indigo-600">{bookingMessage}</p>
            )}

            <section>
              <h3 className="text-2xl font-bold mb-5">Upcoming Events</h3>

              {loading && <p>Loading events...</p>}
              {error && <p className="text-red-600">{error}</p>}

              {!loading && !error && filteredEvents.length === 0 && (
                <p>No events found.</p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

{filteredEvents.map((event) => (
  <div
    key={event.id}
    className="bg-white rounded-xl shadow-sm p-6"
  >
    <span className="text-sm text-indigo-600 font-semibold">
      {event.category}
    </span>

    <h4 className="text-xl font-bold mt-2 mb-3">
      {event.name}
    </h4>

    <p className="text-slate-500">Venue: {event.venue}</p>

    <p className="text-slate-500 mt-2">
      Date: {new Date(event.event_date).toLocaleDateString()}
    </p>

    <p className="font-semibold mt-3">
      Ticket Price: ₹{event.ticket_price}
    </p>

    <p className="text-slate-500 mt-1">
      Available Seats: {event.seats_available}
    </p>

    <input
      type="number"
      min="1"
      max={event.seats_available}
      value={ticketCounts[event.id] || 1}
      onChange={(e) =>
        setTicketCounts({
          ...ticketCounts,
          [event.id]: e.target.value,
        })
      }
      className="w-full border rounded-lg px-3 py-2 mt-4"
      disabled={event.seats_available === 0}
    />

    <button
      onClick={() => handleBooking(event.id)}
      disabled={event.seats_available === 0}
      className="w-full bg-indigo-600 text-white rounded-lg py-3 mt-3 disabled:bg-slate-400"
    >
      {event.seats_available === 0
        ? "Sold Out"
        : "Book Tickets"}
    </button>

    {activeTab === "events" && (
      <>
        <button
          onClick={() => {
            setEditingEventId(event.id);
            setEventCode(event.event_code);
            setEventName(event.name);
            setEventVenue(event.venue);
            setEventCategory(event.category);
            setEventDate(event.event_date.slice(0, 16));
            setEventPrice(String(event.ticket_price));
            setEventSeats(String(event.seats_available));
            setActiveTab("admin");
            setAdminMessage("");
          }}
          className="w-full bg-amber-500 text-white rounded-lg py-3 mt-3"
        >
          Edit Event
        </button>

        <button
          onClick={() => handleDeleteEvent(event.id)}
          className="w-full bg-red-600 text-white rounded-lg py-3 mt-2"
        >
          Delete Event
        </button>
      </>
    )}
  </div>
))}
</div>
</section>
</>
)}
 {activeTab === "bookings" && (
          <section>
            <h2 className="text-3xl font-bold mb-6">My Bookings</h2>

            {!token ? (
              <p>Please log in to view your bookings.</p>
            ) : bookings.length === 0 ? (
              <p>No bookings found yet.</p>
            ) : (
              <div className="grid gap-5">
                {bookings.map((booking) => (
                  <div key={booking.id} className="bg-white p-6 rounded-xl shadow-sm">
                    <h3 className="font-bold text-lg">
                      Booking #{booking.id}
                    </h3>
                    <p>Event ID: {booking.event_id}</p>
                    <p>Tickets: {booking.tickets}</p>
                    <p>Total Price: ₹{booking.total_price}</p>
                    <p>Status: {booking.status}</p>

                    {booking.status === "confirmed" && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg mt-4"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {bookingMessage && (
              <p className="mt-5 text-indigo-600">{bookingMessage}</p>
            )}
          </section>
        )}

        {activeTab === "login" && (
          <section className="max-w-md mx-auto bg-white rounded-xl shadow-sm p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">Welcome Back</h2>

            <form onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border rounded-lg px-4 py-3 mb-4"
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border rounded-lg px-4 py-3 mb-5"
              />

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg"
              >
                {loginLoading ? "Logging in..." : "Login"}
              </button>
            </form>

            {loginMessage && (
              <p className="mt-4 text-center text-indigo-600">{loginMessage}</p>
            )}
          </section>
        )}
{activeTab === "register" && (
  <section className="max-w-md mx-auto bg-white rounded-xl shadow-sm p-8">
    <h2 className="text-2xl font-bold mb-6 text-center">
      Create Your Account
    </h2>

    <form onSubmit={handleRegister}>
      <input
        type="email"
        placeholder="Email address"
        value={registerEmail}
        onChange={(e) => setRegisterEmail(e.target.value)}
        required
        className="w-full border rounded-lg px-4 py-3 mb-4"
      />

      <input
        type="password"
        placeholder="Password"
        value={registerPassword}
        onChange={(e) => setRegisterPassword(e.target.value)}
        required
        minLength={6}
        className="w-full border rounded-lg px-4 py-3 mb-5"
      />

      <button
        type="submit"
        disabled={registerLoading}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg"
      >
        {registerLoading ? "Registering..." : "Register"}
      </button>
    </form>

    {registerMessage && (
      <p className="mt-4 text-center text-indigo-600">
        {registerMessage}
      </p>
    )}

    <button
      onClick={() => setActiveTab("login")}
      className="w-full mt-4 text-indigo-600"
    >
      Already have an account? Login
    </button>
  </section>
)}

{activeTab === "admin" && (
  <section className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm">
    <h2 className="text-2xl font-bold mb-6">
      {editingEventId ? "Admin Dashboard - Edit Event" : "Admin Dashboard - Create Event"}
    </h2>

    <form
  onSubmit={editingEventId ? handleUpdateEvent : handleCreateEvent}
  className="space-y-4"
>
      <input
        type="text"
        placeholder="Event Code"
        value={eventCode}
        onChange={(e) => setEventCode(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <input
        type="text"
        placeholder="Event Name"
        value={eventName}
        onChange={(e) => setEventName(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <input
        type="text"
        placeholder="Venue"
        value={eventVenue}
        onChange={(e) => setEventVenue(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <input
        type="text"
        placeholder="Category"
        value={eventCategory}
        onChange={(e) => setEventCategory(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <label className="block font-medium">Event Date and Time</label>
      <input
        type="datetime-local"
        value={eventDate}
        onChange={(e) => setEventDate(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <input
        type="number"
        placeholder="Ticket Price"
        min="0"
        value={eventPrice}
        onChange={(e) => setEventPrice(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <input
        type="number"
        placeholder="Available Seats"
        min="1"
        value={eventSeats}
        onChange={(e) => setEventSeats(e.target.value)}
        required
        className="w-full border rounded-lg p-3"
      />

      <button
        type="submit"
        disabled={adminLoading}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg"
      >
        {adminLoading
  ? "Saving..."
  : editingEventId
  ? "Update Event"
  : "Create Event"}
      </button>
    </form>

    {adminMessage && (
      <p className="mt-4 text-center text-indigo-600">
        {adminMessage}
      </p>
    )}
  </section>
)}

      </main>

      <footer className="text-center text-slate-400 py-8">
        © 2026 EventEase. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
