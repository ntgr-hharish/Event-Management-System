import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getEvents, searchEvents } from "../api";

export default function Events({ auth }) {
  const [events, setEvents] = useState([]);
  const [searchType, setSearchType] = useState("name");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchEvents();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await searchEvents(searchType, searchQuery);
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    fetchEvents();
  };

  return (
    <div className="events-page">
      <div className="events-header">
        <h1>Events</h1>
        {auth.role === "ROLE_ADMIN" && (
          <button
            className="btn btn-primary"
            onClick={() => navigate("/create-event")}
          >
            + Create Event
          </button>
        )}
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
        >
          <option value="name">Name</option>
          <option value="location">Location</option>
        </select>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Search by ${searchType}...`}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {searchQuery && (
          <button type="button" className="btn btn-outline" onClick={clearSearch}>
            Clear
          </button>
        )}
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No events found</h3>
          <p>
            {searchQuery
              ? "Try a different search term"
              : "Check back later for upcoming events"}
          </p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div
              key={event.id}
              className="event-card"
              onClick={() => navigate(`/events/${event.id}`)}
            >
              <div className="event-card-header">
                <h3>{event.name}</h3>
                {event.availableSeats !== undefined && (
                  <span
                    className={`seats-badge ${
                      event.availableSeats === 0 ? "sold-out" : ""
                    }`}
                  >
                    {event.availableSeats === 0
                      ? "Sold Out"
                      : `${event.availableSeats} seats left`}
                  </span>
                )}
              </div>
              <div className="event-card-body">
                <div className="event-info">
                  <span className="event-icon">&#128205;</span>
                  {event.location}
                </div>
                <div className="event-info">
                  <span className="event-icon">&#128197;</span>
                  {event.date}
                </div>
                {event.totalSeats !== undefined && (
                  <div className="event-info">
                    <span className="event-icon">&#127915;</span>
                    {event.totalSeats} total seats
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
