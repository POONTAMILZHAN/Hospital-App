# 🏥 MediCare — Hospital Doctor Appointment Booking

A modern, full-stack doctor appointment booking web application with role-based access control, real-time notifications, reviews, prescriptions and analytics.

Built as an **advanced** version of the technical assessment brief, with production-grade features and a polished UI.

---

## ✨ Features

### Core (per assessment brief)
- **Authentication** — JWT-based signup/login with role gating (Patient / Doctor / Admin)
- **Doctor management** — search, filter by specialty, experience, fee, rating
- **Appointment booking** — real-time slot generation from doctor availability, conflict detection
- **Appointment management** — patients view/cancel, doctors mark completed/cancelled with clinical notes
- **Core validations** — no past bookings, no double-booking, must be within doctor's availability, patients can't edit clinical notes
- **Testing** — 26 pytest tests covering auth, doctors, appointments, RBAC and validation edge cases

### Advanced additions
- **Real-time notifications** — in-app notification bell that polls every 30s, with badge counts and mark-as-read
- **Reviews & ratings** — patients rate completed appointments; average rating auto-updates on doctor profile
- **Digital prescriptions** — doctors issue medication + follow-up notes after each visit
- **Video consultations** — mock meeting-link generation for online appointments
- **Doctor availability editor** — per-day working-hour blocks with variable slot durations
- **Admin analytics** — recharts-powered dashboards with 14-day booking trend, revenue, status breakdown
- **User profile management** — editable personal info, blood group, address
- **Dark mode** — system-aware theme toggle stored in localStorage
- **Modern UI** — Tailwind CSS with gradients, glassmorphism, animations, fully responsive
- **Search & filter** — server-side doctor search with sort (rating/experience/fee/name)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite, Tailwind CSS, react-router-dom, axios, recharts, lucide-react, react-hot-toast |
| **Backend** | FastAPI, SQLAlchemy 2.0, Pydantic v2, python-jose (JWT), passlib (bcrypt) |
| **Database** | SQLite (zero-config, single file) — swap to PostgreSQL via `DATABASE_URL` env var |
| **Testing** | pytest + httpx |

---

## 📁 Project Structure

```
hospital/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI app + CORS + routers
│   │   ├── config.py              # Settings
│   │   ├── database.py            # SQLAlchemy setup
│   │   ├── core/
│   │   │   ├── security.py        # JWT + bcrypt helpers
│   │   │   └── dependencies.py    # Auth + role guards
│   │   ├── models/                # SQLAlchemy models
│   │   │   ├── user.py            # User + UserRole enum
│   │   │   ├── doctor.py          # Doctor + DoctorAvailability
│   │   │   ├── appointment.py     # Appointment + statuses
│   │   │   ├── review.py
│   │   │   ├── prescription.py
│   │   │   └── notification.py
│   │   ├── schemas/               # Pydantic DTOs
│   │   ├── routers/
│   │   │   ├── auth.py            # /signup /login /me
│   │   │   ├── doctors.py         # CRUD + slots + availability
│   │   │   ├── appointments.py    # Book / list / update / cancel / prescriptions
│   │   │   ├── reviews.py         # Ratings
│   │   │   ├── notifications.py   # Bell + mark-read
│   │   │   └── admin.py           # Stats + user list + trend
│   │   └── services/
│   │       ├── slot_service.py    # Slot generation + availability check
│   │       └── notification_service.py
│   ├── tests/                     # 26 pytest tests
│   ├── seed.py                    # Populate demo data
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── App.jsx                # Routes
    │   ├── main.jsx               # Providers (auth, theme, toaster)
    │   ├── contexts/              # AuthContext, ThemeContext
    │   ├── services/api.js        # Axios wrappers
    │   ├── components/            # Navbar, DoctorCard, AppointmentCard, ...
    │   ├── pages/
    │   │   ├── Landing.jsx        # Marketing page
    │   │   ├── Login.jsx, Signup.jsx, Profile.jsx
    │   │   ├── DoctorList.jsx     # Search + filter
    │   │   ├── DoctorDetail.jsx   # Reviews + availability
    │   │   ├── BookAppointment.jsx
    │   │   ├── AppointmentDetail.jsx
    │   │   ├── PatientDashboard.jsx, PatientAppointments.jsx
    │   │   ├── DoctorDashboard.jsx, DoctorAppointments.jsx, DoctorSchedule.jsx
    │   │   └── AdminDashboard.jsx, AdminUsers.jsx, AdminDoctors.jsx
    │   └── utils/format.js
    ├── tailwind.config.js
    ├── vite.config.js             # /api proxy to :8000
    └── package.json
```

---

## 🚀 Quickstart

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python seed.py              # populate demo doctors + accounts
uvicorn app.main:app --reload
```

Backend runs on http://127.0.0.1:8000
API docs (Swagger) at http://127.0.0.1:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173 (auto-proxied to backend `/api`)

### 3. Run tests

```bash
cd backend
pytest -v
```

**Expected: 26 passed** (auth, doctors, appointments — including RBAC and validation edge cases)

---

## 🔑 Demo Credentials

The `seed.py` script creates the following accounts:

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@medicare.com | admin123 |
| **Patient** | patient@demo.com | patient123 |
| **Doctor** | sarah.chen@medicare.com | doctor123 |

Additional doctors (all with password `doctor123`):
- `michael.rivera@medicare.com` (Dermatology)
- `priya.sharma@medicare.com` (Pediatrics)
- `james.oconnell@medicare.com` (Orthopedics)
- `aisha.hassan@medicare.com` (Neurology)
- `thomas.becker@medicare.com` (General Physician)
- `elena.rossi@medicare.com` (Psychiatry)
- `david.wong@medicare.com` (ENT)

Every seeded doctor has Mon-Fri 9-13 + 14-18 and Sat 10-14 availability.

---

## 🎯 Demo Flow

### Patient flow
1. Signup or login as `patient@demo.com / patient123`
2. Land on the **Patient Dashboard** — stats + upcoming appointments
3. Click **Find Doctors** → filter by specialty, min. experience, max fee, sort by rating
4. Open a doctor's profile → see availability grid + past reviews
5. Click **Book Appointment** → pick date, choose available slot, select in-person or video, add reason/symptoms
6. Confirm → notification bell lights up, appointment appears in "Upcoming"
7. After a doctor marks it completed → patient can **leave a review** and view **prescription**

### Doctor flow
1. Login as `sarah.chen@medicare.com / doctor123`
2. **Doctor Dashboard** — today's schedule + total revenue + rating
3. **Appointments** tab → filter confirmed/completed/cancelled
4. Click any appointment → **Mark Completed** with diagnosis + notes
5. After completing → **Add Prescription** (medications, instructions, follow-up date)
6. **Schedule** tab → edit profile (specialty, fee, bio) + add/remove weekly availability slots

### Admin flow
1. Login as `admin@medicare.com / admin123`
2. **Admin Dashboard** — 14-day booking trend chart, revenue, doctor/patient counts, status breakdown
3. **Users** tab → search all users by name/role
4. **Doctors** tab → onboard a new doctor via modal form

---

## 🔒 Security & Validations

- Passwords hashed with **bcrypt**
- Access tokens signed with **HS256 JWT** (7-day expiry, configurable)
- Role-based dependency injection: `get_current_patient`, `get_current_doctor`, `get_current_admin`
- Server-side validations:
  - Cannot book in the past
  - Cannot book more than 90 days out
  - Slot must fall inside a doctor's `DoctorAvailability` window
  - Cannot double-book the same slot (checks CONFIRMED + PENDING)
  - Patients can only cancel their own appointments — not edit clinical notes
  - Doctors can only touch their own appointments
  - Once COMPLETED/CANCELLED, status is immutable
  - Reviews only allowed on COMPLETED appointments the patient owns; one per appointment
  - Admin signup blocked via public endpoint

---

## 🧪 Test Coverage

```
tests/test_auth.py         — 8 tests   signup, login, JWT, /me, updates, role gating
tests/test_doctors.py      — 8 tests   list, filter, RBAC, slots, past-date rejection
tests/test_appointments.py — 10 tests  booking rules, double-booking, role-based edits
────────────────────────────────────────
26 passed
```

Run with `pytest -v`.

---

## 🎨 UI Highlights

- **Brand-gradient** primary theme (`#1c72ef → #14b8a6`)
- Glassmorphism nav with backdrop blur
- Animated hero + floating gradient orbs on landing
- Charts (line, pie, bar) via **recharts** on admin dashboard
- Toast notifications via **react-hot-toast**
- Notification bell with unread badge + polling
- Dark mode via `class` strategy — respects OS preference on first load
- Fully responsive — mobile hamburger menu, adaptive grids

---

## 📚 API Overview

All endpoints under `/api/v1`. See interactive docs at `/docs`.

**Auth** — `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/me`
**Doctors** — `GET /doctors` (search+filter+sort), `GET /doctors/:id`, `GET /doctors/:id/slots?target_date=YYYY-MM-DD`, `GET /doctors/specialties`, `POST /doctors` (admin), `GET/PATCH /doctors/me`, `POST/DELETE /doctors/me/availability/:id`
**Appointments** — `POST /appointments`, `GET /appointments`, `GET /appointments/:id`, `PATCH /appointments/:id`, `DELETE /appointments/:id`, `POST /appointments/:id/prescription`, `GET /appointments/:id/prescription`
**Reviews** — `POST /reviews`, `GET /reviews/doctor/:id`
**Notifications** — `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`
**Admin** — `GET /admin/stats`, `GET /admin/users`, `GET /admin/appointments/trend?days=14`

---

## 🎬 What would I improve with more time

- **WebSocket-based real-time notifications** (currently 30s polling)
- **Email + SMS reminders** via Celery/Redis background workers
- **File uploads** for medical records, lab reports, doctor profile photos (currently only URL field)
- **Payment gateway** integration (Stripe test-mode) for consultation fees
- **Recurring appointment support** (e.g. weekly therapy sessions)
- **Doctor calendar sync** (iCal / Google Calendar export)
- **Search-as-you-type** with server-side full-text index (Postgres tsvector)
- **Full audit log** table for compliance (HIPAA-adjacent)
- **Frontend unit tests** with Vitest + React Testing Library
- **Docker + docker-compose** for one-command spin-up
- **Rate limiting** on auth endpoints
- **Refresh tokens** in HTTP-only cookies (currently single access token in localStorage)

---

## 📝 Assumptions Made

- **Admin creation** — restricted to be seeded only; not exposed via public signup.
- **Slots** — generated dynamically from `DoctorAvailability` on request rather than stored (cheaper, always current).
- **Video links** — generated as mock `https://meet.medicare.local/room/...` URLs; would integrate with Twilio/Daily in prod.
- **Notifications** — polled every 30s from the client; WebSockets would be the next step.
- **Cancellation** — no time-window restriction; would typically block within 2 hours of appointment in prod.
- **Doctor onboarding** — currently admin-only via `POST /doctors`. Doctors cannot self-register (verified specialists only).
- **Timezones** — all times stored/served in UTC; frontend renders in browser locale.

---

## 📄 License

Built for the NFT Technical Assessment — Doctor Appointment Booking App.
