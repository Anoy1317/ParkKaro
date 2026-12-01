<div align="center">

# ParkKaro

### Peer-to-Peer Urban Parking Marketplace & Automated Gate Management Platform for Dhaka

Find verified parking across Dhaka in seconds. Lock guaranteed bays with zero double-booking, pay digitally in BDT, enter with a QR/Gate PIN pass, and manage everything from one role-based dashboard.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Coming%20Soon-2563eb?style=for-the-badge&logo=vercel&logoColor=white)](#deployment)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Built--in-003B57?logo=sqlite&logoColor=white)

</div>

---

## Table of Contents

1. [About the Project](#about-the-project)
2. [Screenshots](#screenshots)
3. [Key Features](#key-features)
4. [How It Works](#how-it-works)
5. [User Roles](#user-roles)
6. [Tech Stack](#tech-stack)
7. [System Architecture](#system-architecture)
8. [Database Design](#database-design)
9. [Security and Role-Based Access Control](#security-and-role-based-access-control)
10. [Project Structure](#project-structure)
11. [Getting Started](#getting-started)
12. [Environment Variables](#environment-variables)
13. [Core API Endpoints](#core-api-endpoints)
14. [Application Routes](#application-routes)
15. [Testing Checklist](#testing-checklist)
16. [Deployment](#deployment)
17. [Troubleshooting](#troubleshooting)
18. [Roadmap](#roadmap)
19. [Team](#team)
20. [Contributing](#contributing)
21. [License](#license)

---

## About the Project

Every day, thousands of private cars, SUVs, electric vehicles, and motorcycles circle congested commercial and residential corridors across Dhaka—including Gulshan, Banani, Dhanmondi, Uttara, Bashundhara R/A, Motijheel, and Karwan Bazar—wasting time and fuel looking for safe, legal parking. Meanwhile, residential driveways, apartment basements, and commercial garages sit underutilized for large parts of the day.

**ParkKaro** solves this. It is a full-stack **peer-to-peer urban parking marketplace** localized for Dhaka, Bangladesh, where:

- **Verified Drivers** (validated via Bangladesh NID or BRTA Driving License) discover nearby spots on an interactive map, reserve hourly or 24-hour bays with atomic slot locking, pay digitally in BDT via sandboxed bKash/Nagad/Card checkout, enter via a QR/Gate PIN pass, and self check-out seamlessly.
- **Parking Hosts** publish unused driveways, basements, or commercial bays through a 4-step wizard with manual BDT pricing, verify arriving drivers using 8-character Gate PINs and masked identity badges, and track base plus 1.5x overtime earnings.
- **Administrators** oversee users, moderate Dhaka listings, resolve booking or overtime disputes, and monitor platform-wide GMV and commissions.

### Problems it solves

| Problem | ParkKaro solution |
|---|---|
| Drivers waste 20–40 minutes circling for safe parking in Dhaka | Split-screen search and interactive Leaflet/OSM map across 12 Dhaka hubs |
| Double-booking and gate disputes at private lots | Atomic per-bay `slot_locks` in SQLite (`slotKey#spaceN`) prevent overlapping bookings |
| Security concerns for residential property owners | Mandatory Driver NID / BRTA Driving License verification and masked ID badges at check-in |
| Unfair overstays blocking upcoming reservations | Automated Asia/Dhaka (`+06:00`) overtime engine with 15-min grace and 1.5x 30-min billing blocks |
| Cash handling and paper token friction | Cashless bKash/Nagad/Card sandbox checkout and instant QR + 8-char Gate PIN passes |

---

## Screenshots



| Landing Page | Search & Interactive Dhaka Map |
|---|---|
| ![Landing](https://github.com/user-attachments/assets/54b428f3-d97b-48b5-ad2a-bf4d2f300f82) | ![Search Map](https://github.com/user-attachments/assets/eb8276ad-72dc-4428-b36e-c9b4dc762a00) |

| Booking Checkout & QR Pass | Driver Hub & Self Check-Out |
|---|---|
| ![Checkout](https://github.com/user-attachments/assets/e69f87c3-6c57-4afe-b521-79a42877f335)) | ![Driver Hub](https://github.com/user-attachments/assets/7829d4d8-9e1d-444f-91c3-53369b476bd2) |

| Host Dashboard & Gate PIN Verify | Admin Panel & Dispute Center |
|---|---|
| ![Host Dashboard](https://github.com/user-attachments/assets/1e9a956f-69d6-47ab-b8cc-55af3aacc4d4) | ![Admin Panel](https://github.com/user-attachments/assets/2b7f662c-61c0-44ee-bf60-0593ea5640b1) |

---

## Key Features

### For Drivers

| Module | What you can do |
|---|---|
| **Identity-Verified Onboarding** | Register with mandatory Bangladesh NID (10, 13, or 17 digits) or BRTA Driving License (8–20 characters), validated via Zod on client and server |
| **Dhaka Search & Map** | Filter across 12 Dhaka areas by date, vehicle type, parking type (Covered/Basement/Garage/Open), price range, amenities, and rating with synchronized Leaflet/OSM map pins |
| **BRTA Vehicle Registry** | Save multiple vehicles with full BRTA plate formats (up to 40 chars, e.g., `DHAKA METRO-GA-26-1045`), type (`CAR`, `SUV`, `EV`, `BIKE`), make, model, and default selection |
| **Atomic Booking & Checkout** | Real-time 24-hour slot availability, hourly or discounted 24-hour full-day booking, and sandboxed bKash, Nagad, or Card/BD Bank settlement |
| **Digital QR & Gate PIN** | Instant Base64 QR Access Pass and 8-character Gate Verification PIN with Google Maps turn-by-turn navigation |
| **Self Check-Out & Overtime** | End active sessions from Driver Hub or My Bookings with a 15-minute free grace period and automatic 1.5x overtime settlement if exceeded |
| **Messaging, Reviews & Favorites** | Direct role-based chat with hosts and admin, 1–5 star post-trip reviews, saved favorite spots, and in-app notifications |

### For Parking Hosts

- **4-Step Listing Creation Wizard:** Publish Dhaka spaces with neighborhood coordinates, bay capacity (1–50), supported vehicle types, amenities, manual hourly/daily BDT rates (with live 10% commission preview), and cancellation policies (`FLEXIBLE`, `MODERATE`, `STRICT`).
- **Gate PIN / QR Verification:** Verify arriving drivers on the Host Dashboard to view their masked ID badge (e.g., `NID ••••7890`) and BRTA plate, transitioning bookings from `CONFIRMED` to `ACTIVE`.
- **Overtime Protection & Payouts:** Live pulsing overtime alerts (`+XX min • +৳XX`), host-side check-out controls, and financial tracking of 90% base earnings + 100% overtime base fees with weekly payout requests.

### For Administrators

- **Platform KPIs:** Real-time GMV, 10% platform revenue, active listings, bookings today, and local SQLite runtime health.
- **Governance & Moderation:** Inspect users and NID/DL verification status, suspend/reactivate accounts, and approve or deactivate parking listings.
- **Dispute Resolution Center:** Review open driver/host claims, record formal resolutions (`RESOLVED` / `DISMISSED`), and notify affected parties.

### Pricing & Overtime Rules (Enforced on Server)

| Rule | Specification |
|---|---|
| **Platform Commission** | `10%` of base booking amount (Host receives `90%`) |
| **Free Grace Period** | `15 minutes` past scheduled `endTime` (Asia/Dhaka `+06:00`) at `৳0` extra |
| **Overtime Billing** | Rounded up in `30-minute` blocks at `1.5x` hourly rate (`+10%` platform fee; Host keeps `100%` of overtime base) |
| **Currency** | Bangladeshi Taka (`৳` / `BDT`) formatted with `en-BD` |

---

## How It Works

```mermaid
flowchart LR
    A[Driver Registers with NID/DL] --> B[Search Dhaka Area & Map]
    B --> C[Check 24h Slot Availability]
    C --> D[Acquire Atomic Slot Lock & Pay BDT]
    D --> E[Receive QR Pass & 8-Char Gate PIN]
    E --> F[Host Verifies PIN at Gate -> ACTIVE]
    F --> G[Driver Self Check-Out & Overtime Check]
    G --> H[Locks Released -> COMPLETED & Review]
```

### Atomic Booking & Gate Lifecycle

```mermaid
sequenceDiagram
    participant D as Driver
    participant UI as React SPA
    participant API as Express API
    participant DB as SQLite Store
    participant H as Parking Host

    D->>UI: Select date, hours, vehicle & bKash/Nagad
    UI->>API: POST /bookings
    API->>DB: Verify hours & acquire atomic slot_locks (#spaceN)
    DB-->>API: Locks acquired (or 409 Conflict)
    API-->>UI: Booking CONFIRMED + QR Pass & 8-Char PIN
    D->>H: Present QR Pass / Gate PIN on arrival
    H->>API: POST /bookings/verify-checkin (PIN)
    API->>DB: Verify ownership -> status = ACTIVE
    D->>API: POST /bookings/:id/checkout (settle overtime if >15m)
    API->>DB: Release slot_locks -> status = COMPLETED
```

---

## User Roles

| Role | Access |
|---|---|
| **Guest User** | Browse landing page, search Dhaka parking hubs, inspect interactive map, spot details, and reviews |
| **Verified Driver (`DRIVER`)** | Manage BRTA vehicles, book slots, pay via sandbox, view QR/PIN pass, self check-out, message hosts, submit reviews |
| **Parking Host (`HOST`)** | Publish/manage Dhaka listings with manual BDT pricing, verify Gate PINs, monitor overtime, track earnings & payouts |
| **Administrator (`ADMIN`)** | View platform analytics, manage users & listings, resolve disputes, and provide direct support messaging |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Lucide Icons |
| Maps & Navigation | Leaflet, OpenStreetMap tiles, Google Maps deep-link directions |
| Backend | Node.js 22+, Express.js, TypeScript, Zod schema validation |
| Authentication | HS256 JWT (7-day expiry), bcryptjs (10 rounds), in-memory token revocation |
| Database | Node 22 built-in SQLite (`backend/data/parkkaro.sqlite`) document store |
| Payments | Local Bangladesh sandbox simulator (bKash, Nagad, SSLCommerz / BD Bank) |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Browser["Browser (React + Vite SPA)"]
        PUB["Public Pages (Landing, Search/Map, Details)"]
        DRV["Driver Hub (Bookings, Vehicles, Messages)"]
        HST["Host Hub (Wizard, Gate Verify, Earnings)"]
        ADM["Admin Panel (Users, Listings, Disputes)"]
        CTX["AuthContext + ToastContext + API Client"]
        PUB --> CTX
        DRV --> CTX
        HST --> CTX
        ADM --> CTX
    end

    subgraph Server["Node.js + Express REST API"]
        MW["JWT Auth & RBAC Middleware + Zod"]
        SVC["Domain Services (Booking, Pricing, SlotLock, Messaging)"]
        REPO["Repositories (BaseRepository + Indexes)"]
        MW --> SVC --> REPO
    end

    subgraph Storage["Local Persistence"]
        SQL["SQLite (parkkaro.sqlite) — 13 Collections"]
    end

    CTX -- "REST JSON (Bearer JWT)" --> MW
    REPO --> SQL
```

### Design decisions

- **Zero external paid dependencies:** Runs completely locally using Node 22's built-in SQLite and OpenStreetMap tiles with automatic demo seeding on first startup.
- **Deterministic, non-AI core:** All search filtering, host pricing, commission math, and overtime billing use transparent, server-enforced rules rather than external LLM APIs.
- **Atomic concurrency control:** Multi-bay listings lock individual space intervals (`slotKey#spaceN`) in `slot_locks` to guarantee zero double-bookings.
- **Strict server-side authority:** `hostId`, `driverId`, commission splits, and overtime fees are always computed on the backend from verified JWTs and database records.

---

## Database Design

```mermaid
erDiagram
    USERS ||--o{ VEHICLES : "owns"
    USERS ||--o{ PARKING_LISTINGS : "hosts"
    USERS ||--o{ BOOKINGS : "books"
    PARKING_LISTINGS ||--o{ BOOKINGS : "receives"
    PARKING_LISTINGS ||--o{ SLOT_LOCKS : "locks"
    BOOKINGS ||--o{ SLOT_LOCKS : "holds"
    BOOKINGS ||--o{ PAYMENTS : "settled by"
    BOOKINGS ||--o| REVIEWS : "rated by"
    BOOKINGS ||--o{ DISPUTES : "raises"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ FAVORITES : "saves"
    CONVERSATIONS ||--o{ MESSAGES : "contains"
```

| Collection | Purpose |
|---|---|
| `users` | Driver, Host, and Admin profiles, bcrypt hashes, phone, and NID/DL verification fields |
| `vehicles` | Registered BRTA license plates, vehicle types (`CAR`/`SUV`/`EV`/`BIKE`), make, model, default flag |
| `parking` | Dhaka neighborhood listings, coordinates, capacity, manual BDT rates, amenities, 7-day hours |
| `slot_locks` | Atomic per-bay interval locks (`listingId` + `slotKey#spaceN`) preventing double-booking |
| `bookings` | Reservation windows, BDT breakdown, QR/PIN codes, check-in/out timestamps, and overtime totals |
| `payments` / `payouts` | Sandbox bKash/Nagad/Card payment records, refunds, and host payout requests |
| `conversations` / `messages` | Role-scoped direct chat threads and message history |
| `reviews` / `favorites` / `notifications` / `disputes` | Post-trip ratings, saved spots, real-time alert feeds, and admin dispute resolutions |

---

## Security and Role-Based Access Control

- **JWT & Password Hashing:** Passwords are hashed with `bcryptjs` (10 rounds); authenticated requests require signed HS256 Bearer tokens, and `POST /auth/logout` revokes active tokens immediately.
- **Role-Based Route Guards:** Backend `requireRole('DRIVER' | 'HOST' | 'ADMIN')` middleware enforces strict privilege separation; public registration blocks `ADMIN` role creation.
- **Identity Privacy:** Full driver NID and Driving License numbers are never exposed to hosts—only masked badges (e.g., `NID ••••7890` or `DL ••••0001`) are returned during gate verification.
- **Gate Secret Protection:** Raw `qrVerificationCode` PINs are stripped from host booking list responses so check-in requires physical/verbal handoff from the driver.
- **Schema Validation:** All incoming API payloads are validated strictly with Zod before reaching domain services.

---

## Project Structure

```
ParkKaro/
├── backend/
│   ├── data/                   # Auto-generated parkkaro.sqlite database
│   ├── scripts/                # Deterministic Dhaka seed data & runner
│   ├── src/
│   │   ├── config/             # Environment & SQLite table config
│   │   ├── handlers/           # Express route handlers (auth, parking, bookings, etc.)
│   │   ├── middleware/         # JWT auth, RBAC, error handling
│   │   ├── models/             # TypeScript domain models
│   │   ├── repositories/       # SQLite document-store repositories
│   │   ├── services/           # Business logic (Booking, Overtime, Messaging, Admin)
│   │   ├── utils/              # Date/Asia-Dhaka helpers & validators
│   │   └── app.ts              # Express app bootstrap
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                # Typed REST API client modules
│   │   ├── components/         # Navbar, Footer, SearchBar, MapPanel, QRDisplay, Modals
│   │   ├── context/            # AuthContext & ToastContext
│   │   ├── pages/
│   │   │   ├── public/         # Landing, SearchResults, ParkingDetails, Login, Register
│   │   │   ├── driver/         # Dashboard, Bookings, Checkout, Confirmation, Vehicles, Messages
│   │   │   ├── host/           # BecomeHost, Dashboard, Listings, CreateListing, Earnings
│   │   │   ├── admin/          # Dashboard, Users, Listings, Disputes
│   │   │   └── shared/         # Profile & Settings
│   │   ├── types/              # Shared frontend TypeScript interfaces
│   │   └── App.tsx             # Role-protected React Router setup
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js 22.13 or newer** (required for built-in `node:sqlite`)
- **npm** and **Git**

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### 2. Start the Backend API

```bash
cd backend
npm install
npm run dev
```

The Express server starts on `http://localhost:3001`. On first startup, it automatically seeds `backend/data/parkkaro.sqlite` with Dhaka parking listings, demo users, and sample bookings.

### 3. Start the Frontend App

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Demo Accounts (Seeded Automatically)

| Role | Email | Password |
|---|---|---|
| **Driver** | `driver1@demo.parkkaro.com` | `demo1234` |
| **Host** | `host1@demo.parkkaro.com` | `demo1234` |
| **Admin** | `admin@demo.parkkaro.com` | `demo1234` |

### Available Scripts

| Command | Directory | Description |
|---|---|---|
| `npm run dev` | `backend/` or `frontend/` | Start development server |
| `npm run build` | `backend/` or `frontend/` | Compile TypeScript / create production Vite bundle |
| `npx tsc --noEmit` | `backend/` or `frontend/` | Run strict TypeScript type-checking |

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=3001
DATABASE_FILE=parkkaro.sqlite
JWT_SECRET=your_secure_jwt_secret_here
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

---

## Core API Endpoints

| Endpoint | Role | Description |
|---|---|---|
| `POST /api/auth/register` / `/login` / `/logout` | Public / Auth | Registration (with Driver NID/DL check), JWT login, token revocation |
| `GET /api/parking` / `POST /api/parking` | Public / Host | Search Dhaka spaces (limit 50) & publish new listings |
| `GET /api/parking/:id/availability` | Public | Real-time 24-hour slot availability check |
| `POST /api/vehicles` / `GET /api/vehicles` | Driver | Register and manage BRTA vehicles |
| `POST /api/bookings` | Driver | Acquire atomic `slot_locks` and create `CONFIRMED` booking + QR/PIN |
| `POST /api/bookings/verify-checkin` | Host | Verify 8-char Gate PIN / QR payload (`CONFIRMED` → `ACTIVE`) |
| `GET /api/bookings/:id/overtime` | Driver / Host | Live Asia/Dhaka overtime minutes, grace status & 1.5x fee breakdown |
| `POST /api/bookings/:id/checkout` | Driver | Self check-out, settle overtime if >15 min, release `slot_locks` |
| `POST /api/bookings/:id/cancel` | Driver / Host | Cancel booking, release locks, record sandbox refund |
| `POST /api/payments` & `/confirm` | Driver | Process sandbox bKash, Nagad, or Card/BD Bank payment |
| `GET /api/conversations` & `/messages` | All Roles | Role-based direct messaging and contact discovery |
| `GET /api/host/dashboard` & `/earnings` | Host | Host KPIs, reservations, and 90% base + overtime payouts |
| `GET /api/admin/analytics` & `/disputes` | Admin | Platform GMV, user/listing moderation, and dispute resolution |

---

## Application Routes

| Route | Role | Description |
|---|---|---|
| `/` | Public | Landing page with Dhaka hubs & featured spaces |
| `/search` | Public | Split-screen Dhaka parking search & Leaflet map |
| `/parking/:id` | Public | Spot details, 24h availability, amenities & reviews |
| `/login`, `/register` | Public | Authentication & Driver NID/DL onboarding |
| `/checkout/:id`, `/confirmation/:bookingId` | Driver | Vehicle selection, BDT sandbox payment & QR Access Pass |
| `/driver/dashboard`, `/bookings`, `/vehicles`, `/favorites`, `/messages` | Driver | Driver Hub, active session check-out, vehicles, saved spots & chat |
| `/become-host`, `/host/dashboard`, `/listings`, `/create`, `/earnings` | Host | Earnings calculator, Gate PIN check-in, 4-step wizard & payouts |
| `/admin/dashboard`, `/users`, `/listings`, `/disputes` | Admin | Platform KPIs, user/listing moderation & dispute center |

---

## Testing Checklist

- [ ] **Driver Signup:** Register a new Driver with a valid 10/13/17-digit NID or BRTA Driving License and verify JWT login.
- [ ] **Search & Map:** Filter by Dhaka area (e.g., Gulshan, Banani) and verify synchronized Leaflet map pins.
- [ ] **Atomic Booking:** Book a slot on a 1-bay listing, then attempt a conflicting booking for the same window and confirm HTTP `409 Conflict`.
- [ ] **Gate PIN Check-In:** Copy the 8-char Gate PIN from Driver Hub, verify it on Host Dashboard, and confirm status changes to `ACTIVE` with masked NID badge.
- [ ] **Self Check-Out & Overtime:** Click **Check Out Now** on an active booking; confirm 0 BDT within 15-min grace or 1.5x sandbox payment if past grace.
- [ ] **Host Wizard:** Publish a new listing via `/host/create` with manual BDT pricing and verify it appears immediately in `/search`.
- [ ] **Admin Governance:** Sign in as Admin, suspend/reactivate a user or listing, and resolve an open dispute.

---

## Deployment

- **Frontend:** Deploy `frontend/` to **Vercel** or **Netlify** with `VITE_API_BASE_URL` pointing to your hosted backend API.
- **Backend:** Deploy `backend/` to **Render**, **Railway**, or a Node 22+ VPS with persistent storage for `parkkaro.sqlite`.

---

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `Cannot find module 'node:sqlite'` | Node.js version older than 22.13 | Upgrade to Node.js 22.13+ (`node -v`) |
| `409 BookingConflictError` | All bays for the selected time window are locked | Choose another time slot or release locks by checking out / cancelling |
| Old compiled files in `backend/dist` | Stale TypeScript build output | Run `rm -rf backend/dist && cd backend && npm run build` |
| Frontend cannot reach API | Backend not running or wrong port | Ensure backend is running on port `3001` and check `VITE_API_BASE_URL` |

---

## Roadmap

Completed:

- [x] Role-based JWT authentication with mandatory Driver NID / Driving License verification
- [x] BRTA vehicle registry and Dhaka neighborhood search with Leaflet/OSM map
- [x] Real-time 24-hour availability and atomic SQLite `slot_locks`
- [x] Sandboxed bKash, Nagad, and Card/BD Bank checkout with QR & 8-char Gate PIN passes
- [x] Host Gate PIN verification, Driver self check-out, and 1.5x overtime billing engine
- [x] 4-step Host listing wizard with manual BDT pricing and payout tracking
- [x] Role-based direct messaging, reviews, favorites, and Admin moderation/dispute center

Planned:

- [ ] Live bKash / Nagad / SSLCommerz merchant gateway integration
- [ ] SMS & Email OTP verification and booking reminders
- [ ] Production PostgreSQL migration for horizontal scaling
- [ ] Mobile PWA offline QR pass caching

---

## Team

| Name | Role |
|---|---|
| **Abdur Rahman Hridoy** | Full-stack developer (frontend and backend) |
| **Anoy Saha** | Full-stack developer (frontend and backend) |

Both members collaborated across the frontend, backend, database design, and documentation of ParkKaro.

Daffodil International University, Department of Software Engineering.

---

## Contributing

1. Fork the repository and create a branch: `git checkout -b feature/your-feature`
2. Make your changes and run `npx tsc --noEmit` in both `frontend/` and `backend/`
3. Commit with a clear message: `git commit -m "Add: short description"`
4. Push and open a Pull Request

---

## License

This project was developed for academic purposes. Add a license of your choice (for example MIT) before reusing it publicly.

---

<div align="center">

**ParkKaro** · Built by Abdur Rahman Hridoy and Anoy Saha · Dhaka, Bangladesh

</div>
