import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyBookings, getEventById } from "../api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [eventNames, setEventNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyBookings();
      setBookings(data);

      const uniqueEventIds = [...new Set(data.map((b) => b.eventId))];
      const names = {};
      await Promise.all(
        uniqueEventIds.map(async (id) => {
          try {
            const event = await getEventById(id);
            names[id] = event.name;
          } catch {
            names[id] = "Unknown Event";
          }
        })
      );
      setEventNames(names);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const statusClass = (status) => {
    if (status === "TICKET_ISSUED") return "status-issued";
    if (status === "CONFIRMED") return "status-confirmed";
    return "status-default";
  };

  return (
    <div className="my-bookings-page">
      <h1>My Bookings</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Loading your bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>Browse events and book your first ticket!</p>
          <button className="btn btn-primary" onClick={() => navigate("/events")}>
            Browse Events
          </button>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="booking-card"
              onClick={() => navigate(`/events/${booking.eventId}`)}
            >
              <div className="booking-card-left">
                <h3>{eventNames[booking.eventId] || "Loading..."}</h3>
                <div className="booking-meta">
                  <span>&#127915; {booking.seats} seat(s)</span>
                  <span>&#128196; ID: {booking.id.slice(-8)}</span>
                </div>
              </div>
              <div className="booking-card-right">
                <span className={`booking-status ${statusClass(booking.status)}`}>
                  {booking.status === "TICKET_ISSUED"
                    ? "Ticket Issued"
                    : booking.status === "CONFIRMED"
                    ? "Confirmed"
                    : booking.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
