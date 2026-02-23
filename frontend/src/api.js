const BASE = "http://localhost:8080/api";

function getToken() {
  return localStorage.getItem("token");
}

function authHeaders() {
  return {
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "application/json",
  };
}

export async function register(username, password, isAdmin = false) {
  const url = isAdmin
    ? `${BASE}/auth/register/admin?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
    : `${BASE}/auth/register?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
  const res = await fetch(url, { method: "POST" });
  const text = await res.text();
  if (!res.ok) throw new Error(text);
  return text;
}

export async function login(username, password) {
  const url = `${BASE}/auth/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
  const res = await fetch(url, { method: "POST" });
  const text = await res.text();
  if (!res.ok) throw new Error(text);
  return text;
}

export async function logout() {
  await fetch(`${BASE}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  localStorage.clear();
}

export async function getEvents() {
  const res = await fetch(`${BASE}/events`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Failed to fetch events");
  return res.json();
}

export async function getEventById(id) {
  const res = await fetch(`${BASE}/events/${id}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Event not found");
  return res.json();
}

export async function createEvent(event) {
  const res = await fetch(`${BASE}/events`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(event),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to create event");
  }
  return res.json();
}

export async function searchEvents(type, query) {
  const res = await fetch(
    `${BASE}/events/search/${type}?q=${encodeURIComponent(query)}`,
    { headers: authHeaders() }
  );
  if (!res.ok) throw new Error("Search failed");
  return res.json();
}

export async function bookEvent(eventId, userId, seats) {
  const res = await fetch(`${BASE}/bookings`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ eventId, userId, seats }),
  });
  const data = await res.text();
  if (!res.ok) throw new Error(data);
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

export async function getMyBookings() {
  const res = await fetch(`${BASE}/bookings/my`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Failed to fetch bookings");
  return res.json();
}

export function parseToken(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return { username: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
