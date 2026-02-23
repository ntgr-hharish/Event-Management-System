import { Link, useNavigate } from "react-router-dom";
import { logout } from "../api";

export default function Navbar({ auth, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onLogout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        EventHub
      </Link>
      <div className="nav-links">
        {auth ? (
          <>
            <Link to="/events">Events</Link>
            {auth.role === "ROLE_ADMIN" && (
              <Link to="/create-event">Create Event</Link>
            )}
            {auth.role === "ROLE_USER" && (
              <Link to="/my-bookings">My Bookings</Link>
            )}
            <span className="nav-user">
              {auth.username}
              <span className="nav-role">
                {auth.role === "ROLE_ADMIN" ? "Admin" : "User"}
              </span>
            </span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
