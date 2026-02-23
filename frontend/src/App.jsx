import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import CreateEvent from "./pages/CreateEvent";
import EventDetail from "./pages/EventDetail";
import MyBookings from "./pages/MyBookings";
import { parseToken } from "./api";
import "./App.css";

function App() {
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const parsed = parseToken(token);
      if (parsed) setAuth(parsed);
    }
  }, []);

  const handleLogin = (token) => {
    localStorage.setItem("token", token);
    const parsed = parseToken(token);
    setAuth(parsed);
  };

  const handleLogout = () => {
    localStorage.clear();
    setAuth(null);
  };

  return (
    <BrowserRouter>
      <div className="app">
        <Navbar auth={auth} onLogout={handleLogout} />
        <main className="main">
          <Routes>
            <Route
              path="/login"
              element={
                auth ? <Navigate to="/events" /> : <Login onLogin={handleLogin} />
              }
            />
            <Route
              path="/register"
              element={
                auth ? <Navigate to="/events" /> : <Register onLogin={handleLogin} />
              }
            />
            <Route
              path="/events"
              element={auth ? <Events auth={auth} /> : <Navigate to="/login" />}
            />
            <Route
              path="/events/:id"
              element={auth ? <EventDetail auth={auth} /> : <Navigate to="/login" />}
            />
            <Route
              path="/my-bookings"
              element={
                auth?.role === "ROLE_USER" ? (
                  <MyBookings />
                ) : (
                  <Navigate to="/events" />
                )
              }
            />
            <Route
              path="/create-event"
              element={
                auth?.role === "ROLE_ADMIN" ? (
                  <CreateEvent />
                ) : (
                  <Navigate to="/events" />
                )
              }
            />
            <Route path="*" element={<Navigate to={auth ? "/events" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
