<div align="center">

<img src="https://raw.githubusercontent.com/POONTAMILZHAN/Hospital-App/main/frontend/public/favicon.svg" width="80" height="80" alt="MediCare Logo"/>

# 🏥 MediCare — Hospital Appointment Booking

### A modern, full-stack doctor appointment booking platform with role-based dashboards, real-time notifications, digital prescriptions and analytics.

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)

[![Tests](https://img.shields.io/badge/Tests-26%20Passing-22c55e?style=for-the-badge&logo=pytest&logoColor=white)](#testing)
[![License](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](LICENSE)

---

### 🌐 [Live Demo](https://hospital-app-six-gamma.vercel.app) &nbsp;|&nbsp; 📖 [API Docs](https://medicare-api.onrender.com/docs) &nbsp;|&nbsp; 🎯 [Demo Video](#demo-flow)

> **Live URL:** https://hospital-app-six-gamma.vercel.app  
> **API Base:** https://medicare-api.onrender.com

</div>

---

## 📸 Screenshots

<div align="center">

| Landing Page | Patient Dashboard | Doctor Search |
|:---:|:---:|:---:|
| Modern hero with animated gradients | Stats + upcoming appointments | Filter by specialty, fee, rating |

| Book Appointment | Admin Analytics | Doctor Profile |
|:---:|:---:|:---:|
| Calendar slot picker | Recharts trend & pie charts | Availability grid + reviews |

</div>

---

## ✨ Features

### 👤 Patient
- 🔍 **Search & filter** doctors by specialty, experience, consultation fee, rating
- 📅 **Smart booking** — real-time slot picker with conflict detection
- 📹 **Video or in-person** consultation types
- 💊 **View prescriptions** issued after completed appointments
- ⭐ **Rate & review** doctors after visits
- 🔔 **Live notifications** — booking confirmations, status updates
- 📋 **Appointment history** — filter by status (upcoming / completed / cancelled)

### 🩺 Doctor
- 📊 **Dashboard** — today's schedule, earnings, patient rating
- ✅ **Mark complete** with diagnosis + clinical notes
- 💊 **Issue prescriptions** — medications, instructions, follow-up date
- 🗓️ **Manage schedule** — add/remove weekly availability slots
- ✏️ **Edit profile** — specialty, fee, bio, languages

### 🛡️ Admin
- 📈 **Analytics dashboard** — 14-day booking trend, revenue, status breakdown
- 👨‍⚕️ **Onboard doctors** — create doctor accounts via modal form
- 👥 **User management** — search/filter all users by role
- 💰 **Revenue tracking** — total earnings from completed appointments

### ⚙️ Advanced Technical Features
- 🔐 **JWT authentication** with role-based access control (Patient / Doctor / Admin)
- 🌙 **Dark mode** — system-aware, persisted in localStorage
- 🔔 **Notification bell** — unread badge, mark-read, 30s polling
- 🧪 **26 pytest tests** — auth, doctors, appointments, RBAC, validations
- 📱 **Fully responsive** — mobile hamburger menu, adaptive grids
- 🎨 **Modern UI** — Tailwind CSS, gradients, glassmorphism, animations

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology | Purpose |
|:---:|:---:|:---|
| **Frontend** | React 18 + Vite | SPA with fast HMR |
| **Styling** | Tailwind CSS 3 | Utility-first, dark mode |
| **Charts** | Recharts | Admin analytics |
| **Icons** | Lucide React | Consistent icon set |
| **Toast** | React Hot Toast | Notifications |
| **Backend** | FastAPI | REST API with auto docs |
| **ORM** | SQLAlchemy 2.0 | Database models |
| **Auth** | python-jose + passlib | JWT + bcrypt |
| **Database** | SQLite | Zero-config, swap to Postgres |
| **Testing** | pytest + httpx | 26 integration tests |
| **Deploy FE** | Vercel | Auto CI/CD from GitHub |
| **Deploy BE** | Render | FastAPI hosting |

</div>

---

## 📁 Project Structure

```
Hospital-App/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app + CORS + routers
│   │   ├── config.py               # Settings (SECRET_KEY, DB URL)
│   │   ├── database.py             # SQLAlchemy engine + session
│   │   ├── core/
│   │   │   ├── security.py         # JWT create/decode + bcrypt
│   │   │   └── dependencies.py     # Auth guards + role guards
│   │   ├── models/                 # SQLAlchemy ORM models
│   │   │   ├── user.py             # User + UserRole enum
│   │   │   ├── doctor.py           # Doctor + DoctorAvailability
│   │   │   ├── appointment.py      # Appointment + statuses
│   │   │   ├── review.py           # Doctor ratings
│   │   │   ├── prescription.py     # Digital prescriptions
│   │   │   └── notification.py     # In-app notifications
│   │   ├── schemas/                # Pydantic v2 DTOs
│   │   ├── routers/
│   │   │   ├── auth.py             # signup / login / me
│   │   │   ├── doctors.py          # CRUD + slots + availability
│   │   │   ├── appointments.py     # Book / list / update / cancel
│   │   │   ├── reviews.py          # Ratings
│   │   │   ├── notifications.py    # Bell + mark-read
│   │   │   └── admin.py            # Stats + users + trend
│   │   └── services/
│   │       ├── slot_service.py     # Slot generation + availability check
│   │       └── notification_service.py
│   ├── tests/                      # 26 pytest tests
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_doctors.py
│   │   └── test_appointments.py
│   ├── seed.py                     # Demo data (8 doctors + accounts)
│   ├── render.yaml                 # Render deployment config
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── App.jsx                 # Routes
    │   ├── contexts/               # AuthContext + ThemeContext
    │   ├── services/api.js         # Axios + interceptors
    │   ├── components/             # Navbar, Cards, Bells, Guards
    │   └── pages/
    │       ├── Landing.jsx
    │       ├── Login.jsx / Signup.jsx / Profile.jsx
    │       ├── DoctorList.jsx / DoctorDetail.jsx
    │       ├── BookAppointment.jsx / AppointmentDetail.jsx
    │       ├── PatientDashboard.jsx / PatientAppointments.jsx
    │       ├── DoctorDashboard.jsx / DoctorAppointments.jsx / DoctorSchedule.jsx
    │       └── AdminDashboard.jsx / AdminUsers.jsx / AdminDoctors.jsx
    ├── vercel.json                 # Vercel deployment config
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🚀 Local Setup

### Prerequisites

| Tool | Version | Download |
|---|---|---|
| Python | 3.10 – 3.12 | https://python.org |
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | Comes with Node |

### 1. Clone the repo

```bash
git clone https://github.com/POONTAMILZHAN/Hospital-App.git
cd Hospital-App
```

### 2. Backend

```bash
cd backend

# Install dependencies (pin bcrypt for compatibility)
pip install -r requirements.txt

# Seed demo database
python seed.py

# Start API server
uvicorn app.main:app --reload
# → http://localhost:8000
# → Swagger docs at http://localhost:8000/docs
```

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# → http://localhost:5173
```

> **Note:** The frontend proxies `/api` to `http://localhost:8000` automatically via Vite config.

---

## 🔑 Demo Credentials

| Role | Email | Password | Access |
|:---:|:---|:---:|:---|
| 🛡️ **Admin** | admin@medicare.com | admin123 | Full analytics, user & doctor management |
| 🧑‍⚕️ **Patient** | patient@demo.com | patient123 | Book, view, cancel appointments |
| 👨‍⚕️ **Doctor** | sarah.chen@medicare.com | doctor123 | Manage schedule, complete appointments |

All 8 seeded doctors use password `doctor123`:

| Doctor | Specialty | Fee |
|---|---|---|
| Dr. Sarah Chen | Cardiology | $150 |
| Dr. Michael Rivera | Dermatology | $120 |
| Dr. Priya Sharma | Pediatrics | $100 |
| Dr. James O'Connell | Orthopedics | $180 |
| Dr. Aisha Hassan | Neurology | $200 |
| Dr. Thomas Becker | General Physician | $80 |
| Dr. Elena Rossi | Psychiatry | $140 |
| Dr. David Wong | ENT | $110 |

---

## 🎯 Demo Flow

### Patient Flow
```
Sign up / Login → Patient Dashboard → Find Doctors
→ Filter by specialty / fee / rating → Doctor Profile
→ Book Appointment → Pick date + slot + type (video/in-person)
→ Confirmation + notification → View in My Appointments
→ After completion → Leave review + view prescription
```

### Doctor Flow
```
Login → Doctor Dashboard (today's schedule + earnings)
→ Appointments tab → Mark Completed → Add diagnosis + notes
→ Issue Digital Prescription → Manage Schedule (add/remove slots)
```

### Admin Flow
```
Login → Analytics Dashboard (charts: trend, revenue, status)
→ Users tab (search all users by role)
→ Doctors tab → Onboard New Doctor (modal form)
```

---

## 🧪 Testing

```bash
cd backend
pytest -v
```

```
tests/test_auth.py          8 tests  ✅  signup, login, JWT, /me, profile update
tests/test_doctors.py       8 tests  ✅  list, filter, RBAC, slots, past-date guard
tests/test_appointments.py 10 tests  ✅  booking rules, double-book, role-based edits
─────────────────────────────────────────────────────
26 passed in ~24s
```

---

## 🔒 Security

- Passwords hashed with **bcrypt** (cost factor 12)
- JWT tokens signed with **HS256**, configurable expiry (default 7 days)
- Role-based dependency injection — every route enforces its role
- Server-side validations:
  - ❌ Cannot book in the past
  - ❌ Cannot double-book the same slot
  - ❌ Cannot book outside doctor's availability hours
  - ❌ Patients cannot edit clinical notes / diagnosis
  - ❌ Completed/Cancelled appointments are immutable
  - ❌ Admin accounts blocked from public signup
  - ✅ One review per completed appointment per patient

---

## 🌐 Deploy Your Own

### Backend → Render (Free)

1. Go to **https://render.com** → New Web Service
2. Connect your GitHub → select `POONTAMILZHAN/Hospital-App`
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt && python seed.py`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add environment variable: `SECRET_KEY` = any random string
5. Deploy → copy the URL (e.g. `https://medicare-api.onrender.com`)

### Frontend → Vercel (Free)

1. Go to **https://vercel.com** → New Project
2. Import `POONTAMILZHAN/Hospital-App`
3. Settings:
   - **Root Directory:** `frontend`
   - **Framework:** Vite
4. Add environment variable:
   - `VITE_API_URL` = your Render backend URL (e.g. `https://medicare-api.onrender.com`)
5. Deploy → get your live URL

---

## 📡 API Reference

> Full interactive docs: **https://medicare-api.onrender.com/docs**

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| POST | `/api/v1/auth/signup` | ❌ | Register as patient |
| POST | `/api/v1/auth/login` | ❌ | Login, get JWT token |
| GET | `/api/v1/auth/me` | ✅ | Get current user |
| GET | `/api/v1/doctors` | ✅ | List + search + filter doctors |
| GET | `/api/v1/doctors/:id/slots?target_date=` | ✅ | Get available time slots |
| GET | `/api/v1/doctors/specialties` | ✅ | All specialties |
| POST | `/api/v1/appointments` | Patient | Book appointment |
| GET | `/api/v1/appointments` | ✅ | List own appointments |
| PATCH | `/api/v1/appointments/:id` | ✅ | Update status / notes |
| DELETE | `/api/v1/appointments/:id` | Patient | Cancel appointment |
| POST | `/api/v1/appointments/:id/prescription` | Doctor | Issue prescription |
| POST | `/api/v1/reviews` | Patient | Rate completed appointment |
| GET | `/api/v1/notifications` | ✅ | Get notifications |
| GET | `/api/v1/admin/stats` | ✅ | Role-scoped dashboard stats |
| GET | `/api/v1/admin/appointments/trend` | Admin | 14-day booking trend |

---

## 🔮 Future Enhancements

- [ ] **WebSocket notifications** — replace 30s polling with real-time push
- [ ] **Email / SMS reminders** — Celery + Redis background workers
- [ ] **Payment gateway** — Stripe integration for consultation fees
- [ ] **File uploads** — lab reports, medical records (AWS S3)
- [ ] **Doctor calendar sync** — iCal / Google Calendar export
- [ ] **Recurring appointments** — weekly therapy sessions
- [ ] **Docker + docker-compose** — one-command spin-up
- [ ] **Refresh tokens** — HTTP-only cookies, silent re-auth

---

## 🙏 Acknowledgements

Built as part of the **NFT Technical Assessment — Hospital Doctor Appointment Booking Web App**

**Stack:** React · FastAPI · Tailwind CSS · SQLAlchemy · JWT · Recharts · Lucide

---

<div align="center">

Made with ❤️ by [POONTAMILZHAN](https://github.com/POONTAMILZHAN)

⭐ **Star this repo if you found it useful!** ⭐

</div>
