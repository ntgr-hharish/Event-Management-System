# Event Booking System

A full-stack event booking application built with **Spring Boot** and **React**.

Admins create events, users browse and book tickets. Ticket generation is handled asynchronously via RabbitMQ.

## Tech Stack

### Backend
- **Java 25** + **Spring Boot 3.5.5**
- **MongoDB** — primary data store (users, events, bookings, tickets)
- **Redis** — caching (events list), distributed locking (concurrent bookings), JWT blacklist (logout)
- **Elasticsearch** — full-text search on events by name and location
- **RabbitMQ** — async ticket generation after booking
- **JWT** — stateless authentication with role-based access control

### Frontend
- **React 19** + **Vite**
- **React Router** — client-side routing
- Clean, modern UI with custom CSS

## Architecture

```
User registers/logs in → JWT token issued
          ↓
Admin creates event → saved to MongoDB + indexed in Elasticsearch
          ↓
User books event → Redis lock acquired → seat check → booking saved → message sent to RabbitMQ
          ↓
RabbitMQ consumer → generates ticket → updates booking status to TICKET_ISSUED
          ↓
User views bookings → fetched from MongoDB
```

## Prerequisites

- **Java 25** (JDK)
- **Node.js** (v18+)
- **Docker Desktop** (for MongoDB, Redis, RabbitMQ, Elasticsearch)

## How to Run

### 1. Start Infrastructure (Docker)

From the project root:

```bash
cd backend
docker-compose up -d
```

This starts:
| Service       | Port  |
|---------------|-------|
| MongoDB       | 27017 |
| Redis         | 6379  |
| RabbitMQ      | 5672 (management UI: 15672) |
| Elasticsearch | 9200  |

Wait ~15 seconds for Elasticsearch to fully initialize.

### 2. Start Backend

```bash
cd backend
./mvnw spring-boot:run
```

The backend starts on **http://localhost:8080**.

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173**.

### 4. Open the App

Go to **http://localhost:5173** in your browser.

## Usage

### Register & Login
- Go to `/register` to create an account
- Toggle **"Register as Admin"** checkbox to create an admin account
- After registration, you are automatically logged in

### Admin
- Create events with name, location, date, and total seats
- View all events

### User
- Browse all events
- Search events by name or location (powered by Elasticsearch)
- Click an event to view details and book seats
- View booked tickets on the **"My Bookings"** page

## API Endpoints

### Auth (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register?username=&password=` | Register as user |
| POST | `/api/auth/register/admin?username=&password=` | Register as admin |
| POST | `/api/auth/login?username=&password=` | Login (returns JWT) |
| POST | `/api/auth/logout` | Logout (blacklists token) |

### Events (JWT Required)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/events` | Get all events | Any role |
| GET | `/api/events/{id}` | Get event by ID | Any role |
| POST | `/api/events` | Create event | Admin only |
| GET | `/api/events/search/name?q=` | Search by name | Any role |
| GET | `/api/events/search/location?q=` | Search by location | Any role |

### Bookings (JWT Required)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/bookings` | Book an event | User only |
| GET | `/api/bookings/my` | Get my bookings | User only |

## Key Features

- **Concurrent Booking Safety** — Redis distributed lock prevents double-booking; seat availability is checked and decremented atomically
- **Async Ticket Generation** — RabbitMQ decouples booking from ticket creation for better performance
- **Event Caching** — Redis caches event list (10 min TTL), evicted on new event/booking
- **Full-Text Search** — Elasticsearch indexes events for fast search by name and location
- **JWT Blacklist** — Logout invalidates tokens via Redis with auto-expiry
- **Role-Based Access** — Admins manage events, users book and view tickets

## Project Structure

```
event-booking-system/
├── backend/
│   ├── src/main/java/com/netgear/backend/
│   │   ├── config/          # Security, JWT, Redis, RabbitMQ, Elasticsearch configs
│   │   ├── controller/      # REST controllers
│   │   ├── model/           # MongoDB document models
│   │   ├── repository/      # Spring Data repositories
│   │   ├── search/          # Elasticsearch document & repository
│   │   ├── service/         # Business logic
│   │   └── messaging/       # RabbitMQ producer & consumer
│   ├── docker-compose.yml   # MongoDB, Redis, RabbitMQ, Elasticsearch
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar
│   │   ├── pages/           # Login, Register, Events, EventDetail, CreateEvent, MyBookings
│   │   ├── api.js           # Backend API functions
│   │   ├── App.jsx          # Routes & auth state
│   │   └── App.css          # Styles
│   └── package.json
└── README.md
```
