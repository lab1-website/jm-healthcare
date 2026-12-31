# J.M. Health Care (Thyrocare JM Healthcare) — Full MERN Stack

Calm, animation-free, multipage **MERN** website (`MongoDB`, `Express`, `React + Vite`, `Node.js`) for **J.M. Health Care — Poly Clinic and Diagnostic Center**, Midnapore, integrated with your shared Main LIS Server contract.

## Key Requirements Implemented
- **Zero animations** across the entire frontend (`src/index.css` enforces `animation: none !important; transition: none !important;`).
- **Live Test Catalog & Pricing (`server/` + `client/`):**
  - `POST <LIFECARE_SERVER_URL>?api_type=GET_TEST_PRICE` (fallback `API_GET_PRICING`) synced 4s after boot + daily `node-cron` (`0 0 * * *`) + manual `POST /api/tests/sync` (Admin JWT).
  - Live prices (`₹...` or `On Enquiry`) are returned via `GET /api/tests` and displayed across the website and Home Collection selector.
  - `POST /api/bookings/prescription` (optional `multipart/form-data`, field `prescription`, max 10 MB, Cloudinary with Base64 fallback).
  - `POST /api/bookings` (creates `BK-YYYY-XXXX` in MongoDB, resolves authoritative prices server-side, forwards `SEND_BOOKING` to Main LIS Server, stores `lisReferenceId`).
  - `GET /api/bookings`, `GET /api/bookings/list`, `GET /api/bookings/:id`, `GET /api/public/bookings`, `GET /api/public/booking` (LIS Workstation Pull API with `x-api-key` / `Authorization: Bearer` / Admin JWT support).

## Folder Structure
- `client/`: React + Vite + Tailwind CSS v4 frontend
- `server/`: Node.js (`"type": "module"`), Express 5, Mongoose backend following `[folder]/[type].[name].js`
  - `config/config.env.js`, `config/config.db.js`
  - `models/model.test.js`, `models/model.booking.js`, `models/model.doctor.js`, `models/model.enquiry.js`
  - `middleware/middleware.auth.js`, `middleware/middleware.upload.js`, `middleware/middleware.error.js`
  - `services/service.lifecareserver.js`, `services/service.cloudinary.js`
  - `schedulers/scheduler.sync.js`
  - `controllers/controller.auth.js`, `controllers/controller.tests.js`, `controllers/controller.booking.js`, `controllers/controller.enquiry.js`
  - `routes/route.auth.js`, `routes/route.tests.js`, `routes/route.booking.js`, `routes/route.enquiry.js`

## Setup & Run Locally

### 1. Backend (`server/`)
```bash
cd server
# Edit server/.env and fill in MONGODB_URI, LIFECARE_SERVER_URL,
# LIFECARE_SERVER_SECRET_KEY, BOOKING_API_KEY (strongly recommended!),
# ADMIN_PASSWORD, JWT_SECRET, and optional CLOUDINARY_* values.
npm install
npm run dev
```

### 2. Frontend (`client/`)
```bash
# In a second terminal:
cd client
# Vite automatically proxies /api/* -> http://localhost:5000 during dev.
npm install
npm run dev
```

For production builds when frontend and backend are hosted on separate domains, set `VITE_API_BASE_URL` in `client/.env` to your deployed backend origin.

## Security Note
Always set a strong `BOOKING_API_KEY` in `server/.env` for production so patient booking pull endpoints (`/api/bookings`, `/api/public/bookings`, `/api/bookings/:id`) cannot be accessed without authentication.
