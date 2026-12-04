<div align="center">
  <img src="konsultap/img/Konsultap.png" alt="KonsulTap — Hospital Queue Management System" width="340" />

  <p><strong>Online Consultation Booking, Live Queue Tracking &amp; Clinic Management System</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-%3E%3D18-0d6b3f?style=flat-square&logo=node.js&logoColor=white" alt="Node.js >= 18" />
    <img src="https://img.shields.io/badge/Express-4.x-15251c?style=flat-square&logo=express&logoColor=white" alt="Express 4" />
    <img src="https://img.shields.io/badge/Database-MySQL%20%2F%20TiDB%20Cloud-0d6b3f?style=flat-square&logo=mysql&logoColor=white" alt="MySQL / TiDB Cloud" />
    <img src="https://img.shields.io/badge/Forecast-TensorFlow.js-b7791f?style=flat-square&logo=tensorflow&logoColor=white" alt="TensorFlow.js" />
    <img src="https://img.shields.io/badge/Deploy-Vercel%20%7C%20Render-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel / Render" />
  </p>

  <p><em>Developed by IT 314 Group 12 &middot; Batangas State University</em></p>
</div>

---

## Overview

**KonsulTap** is a full-stack hospital queue and outpatient appointment management system designed to reduce lobby crowding and streamline clinic operations. Patients can book consultations online, check predicted busy hours, and monitor live queues from their phones, while doctors and hospital administrators manage queues, facilities, medical records, and schedules in real time.

---

## Key Features

### Patient Portal
- **Online Consultation Booking:** Select a department, date, time slot, and available doctor to receive a unique reference code (`KT-XXXXXX`).
- **Summarized Print Slip:** Clean, printable appointment slip containing **Reference Code, Department, Doctor, Room, and Time**.
- **My Appointments & Queue Tracking:** Track active appointments, check estimated wait times, check in upon arrival (*"I'm here"*), reschedule, or cancel.
- **Live Queue Board:** View real-time *Now Serving* and *Next* queues by department with automatic updates (SSE with serverless auto-refresh fallback).
- **Best Time to Visit:** User-friendly peak-hour chart highlighting the busiest and quietest clinic hours for shorter waits.
- **Account & Password Management:** Strict email validation (typo suggestions + DNS mail-domain check + duplicate-email blocking), show/hide password toggles, in-app Change Password, and verified Forgot Password email recovery.

### Doctor Dashboard
- **Clinic Queue & Appointments:** Call patients, mark arrivals, finish consultations, or log no-shows, with a quick shortcut to reserve beds or equipment.
- **Interactive Facility & Equipment Checker:** Search and filter rooms, beds, and medical equipment, and mark units as **In Use**, **Available**, or **Maintenance** with full audit logging.
- **Patient Medical Records (EHR):** Manage patient charts including visits (with amendment history), vitals (with range indicators), allergies, conditions, and medications.
- **Doctor Profile:** Click the doctor's name in the navbar to set specialization (dropdown), update email (automatically synced with Admin), add an optional contact number, or change password.
- **Leave Filing (1–5 Days):** File leave for today or future dates (1 to 5 days max, reason required). Doctors on leave are automatically hidden from patient booking/live queues, and affected patients are reassigned and emailed.

### Admin Console
- **Card-Based Action Dashboard:** Clean clickable action cards for **Requests**, **Doctor Queue Monitor**, **Facilities & Equipment**, **Peak-Hour Forecast**, **Doctors**, **Doctor Leave**, **Audit Log**, **Email Outbox**, and **Admin Accounts**.
- **Appointment Approvals & Notifications:** Confirm or cancel pending requests with automatic confirmation and cancellation emails sent to patients.
- **Doctor Account Management:** Add doctors with a required email to automatically send their **Doctor ID** and **Temporary Password**; edit schedules; or deactivate a doctor to remove their account and free their email for reuse.
- **Admin Account Management:** Create and view additional administrator accounts securely from inside the Admin Console.
- **Audit Log & Email Outbox:** Review the latest staff/record actions and monitor or resend system emails.

### Security & Performance
- **Role-Based Access Control (RBAC):** Server-side `patient`, `doctor`, and `admin` role checks re-verified against the database on every request.
- **Isolated Staff Portal:** Doctor and Administrator sign-in is separated from the public patient login screen, with navigation guards preventing signed-in staff from landing on patient screens.
- **Hardened & Fast:** `helmet` headers, rate limiting, bcrypt password hashing, JWT authentication, cached zero-latency SPA navigation, mobile-optimized forecasting, and direct SSL (`port 465`) SMTP email delivery.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | HTML5, CSS3 (responsive across mobile, tablet, desktop), Vanilla JavaScript, TensorFlow.js |
| **Backend** | Node.js (>= 18), Express 4, `mysql2`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `nodemailer` |
| **Database** | MySQL / TiDB Cloud |
| **Hosting** | Vercel (Serverless API + Global CDN) or Render (Blueprint Web Service) |

---

## Project Structure

```text
Hospital Queue System/
├── api/
│   └── index.js             # Vercel serverless entry point
├── konsultap/               # Static frontend
│   ├── index.html           # SPA markup & animated KonsulTap splash screen
│   ├── css/style.css        # Responsive styles, print slip & animations
│   ├── js/
│   │   ├── app.js           # Views, routing, RBAC & UI interactions
│   │   ├── config.js        # API base URL & optional Google OAuth Client ID
│   │   ├── db.js            # API client & session token manager
│   │   ├── forecast.js      # Peak-hour prediction engine
│   │   └── realtime.js      # SSE client with serverless polling fallback
│   └── img/                 # Konsultap.png logo, hero banner & department icons
├── konsultap-backend/       # Express REST API
│   ├── server.js            # Local / persistent HTTP server entry point
│   ├── src/
│   │   ├── app.js           # Express app & security middleware
│   │   ├── config/          # Environment & MySQL/TiDB pool config
│   │   ├── middleware/      # JWT authentication & role guards
│   │   ├── routes/          # auth, password, public, appointments, records, staff, admin
│   │   ├── jobs/            # Background expiry & email retry jobs
│   │   └── utils/           # Queue math, wait times, email, validation & audit log
│   ├── sql/schema.sql       # Database schema
│   └── scripts/             # migrate, upgrade, seed, trim-doctors, reset-facilities, tests
├── package.json             # Root dependencies for Vercel serverless bundling
├── vercel.json              # Vercel static CDN + /api/* routing
└── render.yaml              # Render Blueprint deployment config
```

---

## Local Setup

### Prerequisites
- **Node.js** v18 or higher
- A **MySQL** or **TiDB Cloud** database

### 1. Install dependencies
```bash
cd konsultap-backend
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your database credentials, Gmail App Password (optional), and a 32+ character `JWT_SECRET`:
```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Initialize the database
```bash
npm run migrate            # Create tables
npm run upgrade            # Apply schema updates to an existing database
npm run seed               # Load demo departments, 3 doctors/dept, accounts & history
npm run reset:facilities   # Reset all beds and equipment to "available"
npm run trim:doctors       # (Optional) Trim an existing DB to 3 doctors per department
```

### 4. Start the server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

---

## Testing

With the backend running (locally or on Vercel), run from `konsultap-backend`:

```bash
npm run test:logic                                      # Scheduling & queue logic unit tests
npm run test:api                                        # End-to-end API & RBAC smoke test (local)
node scripts/test-api.js https://your-app.vercel.app    # Smoke test against live deployment
npm run test:email                                      # Verify Gmail SMTP configuration
```

---

## Deployment

### Vercel
1. Connect this repository in [Vercel](https://vercel.com) with **Framework Preset: Other** and **Root Directory: `./`**.
2. Add your environment variables (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL=true`, `JWT_SECRET`, `TZ_NAME=Asia/Manila`, `MAIL_USER`, `MAIL_APP_PASSWORD`).
3. Allow `0.0.0.0/0` in TiDB Cloud **Networking / IP Access List**, then click **Deploy**.

### Render
1. In [Render](https://render.com), click **New + → Blueprint** and select this repository (`render.yaml` is pre-configured).
2. Enter your prompted TiDB Cloud credentials and click **Deploy Blueprint**.

---

## Disclaimer

This project is an academic demonstration system developed for **IT 314 (Group 12)** at **Batangas State University**. It is **not** intended for real clinical use or storing actual patient health information.
