# ParkKaro Backend

> **Airbnb for Parking** — Express.js and TypeScript backend with a persistent local SQLite document store.

## Architecture

```
Handler (HTTP) → Service (Business Logic) → Repository (Data Access) → SQLite
```

### Key Design Decisions

- **Source of Truth:** Backend owns all data — users, listings, prices, availability, bookings, payments
- **Auth:** Local demo identity headers; unsigned bearer tokens are never trusted
- **Double-booking prevention:** Atomic SQLite transactions with a slot-lock collection
- **Pricing:** Server-side only — frontend never sets prices
- **Payment:** Isolated behind provider interface — mock for hackathon, real provider later

## Setup

### Prerequisites

- Node.js 22.13+ (includes the built-in SQLite module)
- npm 9+

### Install

```bash
cd backend
npm install
```

### Environment

Copy `.env.example` to `.env` to change the port or SQLite file path. No cloud credentials or database server are needed.

### Run Locally

```bash
npm run dev
```

Server starts on `http://localhost:3001`. On first start it seeds the bundled demo dataset into `backend/data/parkkaro.sqlite`; later starts reuse the same database.

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

### Seed Database

```bash
npm run seed
```

Creates deterministic demo parking listings across Bengaluru, 12 demo users (3 drivers, 8 hosts, 1 admin), vehicles, favorites, bookings, payments, payouts, reviews, notifications, conversations, and reports.

#### Demo Identities (for `x-demo-user-id` and `x-demo-role` headers)

| Role | User ID | Name | Email |
|------|---------|------|-------|
| `DRIVER` | `driver_demo_1` | Demo Driver Arjun | driver1@demo.parkkaro.com |
| `DRIVER` | `driver_demo_2` | Demo Driver Priya | driver2@demo.parkkaro.com |
| `DRIVER` | `driver_demo_3` | Demo Driver Rahul | driver3@demo.parkkaro.com |
| `HOST` | `host_demo_1` | Demo Host Vikram | host1@demo.parkkaro.com |
| `HOST` | `host_demo_2` | Demo Host Ananya | host2@demo.parkkaro.com |
| `HOST` | `host_demo_3` | Demo Host Rajesh | host3@demo.parkkaro.com |
| `ADMIN` | `admin_demo_1` | Demo Admin Pooja | admin@demo.parkkaro.com |

## API Documentation

See [docs/API_CONTRACT.md](../docs/API_CONTRACT.md) for complete API reference.

## Database Schema

See [docs/LOCAL_DATABASE.md](../docs/LOCAL_DATABASE.md) for SQLite persistence and setup details.

## Project Structure

```
backend/
├── src/
│   ├── app.ts                    # Express entry point
│   ├── config/                   # Environment & SQLite document store
│   ├── handlers/                 # Route handlers by domain
│   │   ├── parking/              # Parking CRUD + search
│   │   ├── booking/              # Booking lifecycle
│   │   ├── availability/         # Availability checks
│   │   ├── vehicle/              # Vehicle management
│   │   ├── review/               # Reviews
│   │   ├── favorite/             # Favorites
│   │   ├── payment/              # Payment flow
│   │   ├── payout/               # Host payouts
│   │   ├── notification/         # Notifications
│   │   ├── message/              # Messaging
│   │   ├── dispute/              # Disputes
│   │   ├── report/               # Reports
│   │   ├── dashboard/            # Host & driver dashboards
│   │   ├── admin/                # Admin APIs
│   │   └── ai/                   # AI integration endpoints
│   ├── services/                 # Business logic
│   ├── repositories/             # Local document-store data access
│   ├── models/                   # TypeScript interfaces
│   ├── middleware/                # Auth, role, validation, errors
│   ├── validators/               # Zod schemas
│   └── utils/                    # Response, errors, dates, pricing, QR
├── scripts/seed/                 # Demo data seeding
├── tests/                        # Jest tests
├── package.json
├── tsconfig.json
└── .env.example
```

## Local Service Replacements

| Former AWS service | Local replacement |
|---------------------|--------------------|
| DynamoDB | Embedded SQLite document store |
| Cognito | Local demo identity headers |
| S3 | Listing photos remain regular image URLs |
| Bedrock | Deterministic search, recommendation, pricing, and listing fallbacks |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_FILE` | SQLite file name or path (default: `parkkaro.sqlite`) |
| `PORT` | Server port (default: 3001) |
| `PLATFORM_COMMISSION_PERCENT` | Platform fee % (default: 10) |
