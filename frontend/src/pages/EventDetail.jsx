import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById, bookEvent } from "../api";

export default function EventDetail({ auth }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    setLoading(true);
    try {
      const data = await getEventById(id);
      setEvent(data);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async () => {
    setBooking(true);
    setMessage({ type: "", text: "" });
    try {
      await bookEvent(event.id, auth.username, seats);
      setMessage({ type: "success", text: `Booked ${seats} seat(s) successfully! Ticket is being generated.` });
      fetchEvent();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loading">Loading event...</div>;
  if (!event) return <div className="empty-state"><h3>Event not found</h3></div>;

  const isUser = auth.role === "ROLE_USER";
  const soldOut = event.availableSeats === 0;

  return (
    <div className="event-detail-page">
      <button className="btn btn-outline back-btn" onClick={() => navigate("/events")}>
        &#8592; Back to Events
      </button>

      <div className="event-detail-card">
        <div className="event-detail-header">
          <h1>{event.name}</h1>
          <span className={`seats-badge large ${soldOut ? "sold-out" : ""}`}>
            {soldOut ? "Sold Out" : `${event.availableSeats} / ${event.totalSeats} seats available`}
          </span>
        </div>

        <div className="event-detail-info">
          <div className="detail-item">
            <span className="detail-label">Location</span>
            <span className="detail-value">&#128205; {event.location}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Date</span>
            <span className="detail-value">&#128197; {event.date}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Total Capacity</span>
            <span className="detail-value">&#127915; {event.totalSeats} seats</span>
          </div>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        {isUser && !soldOut && (
          <div className="booking-section">
            <h3>Book Tickets</h3>
            <div className="booking-controls">
              <div className="form-group">
                <label>Number of Seats</label>
                <input
                  type="number"
                  min="1"
                  max={event.availableSeats}
                  value={seats}
                  onChange={(e) => setSeats(parseInt(e.target.value) || 1)}
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={handleBook}
                disabled={booking || seats < 1 || seats > event.availableSeats}
              >
                {booking ? "Booking..." : `Book ${seats} Seat(s)`}
              </button>
            </div>
          </div>
        )}

        {!isUser && (
          <div className="admin-notice">
            Admins cannot book events. Switch to a user account to book.
          </div>
        )}
      </div>
    </div>
  );
}
