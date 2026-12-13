# KejaPay Web — Frontend Portal

KejaPay Web is the React + Vite frontend for **KejaPay**, an automated rent collection and property management platform built for Kenyan apartments and student hostels. It connects prospective tenants, current residents, and landlords to the KejaPay Spring Boot API with real-time M-Pesa STK Push payments and instant digital rent receipts.

---

## Tech Stack

- **Framework:** React 19, Vite, React Router v7
- **Styling:** Tailwind CSS (Warm-minimalist editorial aesthetic with `Playfair Display` & `Inter`)
- **State & Networking:** Context API (`AuthContext`) + lightweight typed Fetch client (`src/lib/api.js`) with automatic JWT bearer injection and `401` token expiration handling

---

## Key Features

### 1. Public Editorial Landing & Vacant Rooms Browser (`/`, `/rooms`)
- Unauthenticated visitors can explore available **Single Rooms, Bedsitters, and 1–3 Bedroom Units** across Murang’a and Nairobi.
- Live search by property, unit number, or location, filter by house type, and sort by monthly rent.
- Displays landlord-uploaded room photos, deposit/utility terms, and landlord details (with phone numbers protected until sign-in).

### 2. Role-Based Authentication (`/login`, `/register`)
- Supports **Tenant** and **Landlord** registration with Kenyan MSISDN formatting (`2547XXXXXXXX` / `2541XXXXXXXX`), National ID validation, and Show/Hide password toggles.
- Automatically resolves the logged-in user via `GET /api/auth/me` and routes to `/landlord` or `/tenant`.

### 3. Landlord Dashboard (`/landlord`)
- **Financial Summary Cards:** Live totals for Collected, Outstanding, and Overdue rent (`GET /api/invoices/summary`).
- **Confirmed Payment & Booking Alerts:** Real-time notification feed triggered once a tenant completes M-Pesa payment, displaying the tenant's contact details and M-Pesa receipt code.
- **Unit Management:** Create/edit units with house type, location, deposit/utility notes, and multipart room photo uploads (`POST /api/units/{unitId}/photo`), filter by **All / Vacant / Occupied**, assign tenants by email/phone, or vacate rooms.
- **Bulk Monthly Billing:** Generate monthly rent invoices for all occupied units in one click.

### 4. Tenant Portal (`/tenant`)
- **Self-Service Room Booking:** Browse vacant rooms and click **Book & Pay Rent** (`POST /api/units/{unitId}/book`) to claim a unit and generate the initial rent invoice automatically.
- **One-Tap M-Pesa STK Push:** Trigger a Daraja STK Push prompt to any Kenyan M-Pesa number with live 5-second status polling (`GET /api/payments/{referenceId}/status`).
- **Digital Rent Receipts:** View and print official rent receipts (`GET /api/invoices/{invoiceId}/receipt`) displaying the Safaricom M-Pesa confirmation code.

---

## Project Structure

```text
src/
├── components/        # Navbar, Footer, Field (with password toggle), Modal, Pill, Photo, RequireAuth
├── context/           # AuthContext (JWT persistence & /api/auth/me hydration)
├── lib/               # api.js (Fetch wrapper & ApiError), format.js (KES currency, dates, MSISDN)
└── pages/
    ├── Home.jsx       # Editorial landing page
    ├── Rooms.jsx      # Public vacant rooms catalog + self-service booking
    ├── Login.jsx      # Sign-in page
    ├── Register.jsx   # Role-aware account creation
    ├── landlord/
    │   └── LandlordDashboard.jsx
    └── tenant/
        ├── TenantDashboard.jsx
        ├── PayDialog.jsx      # M-Pesa STK Push & 5s status polling modal
        └── ReceiptDialog.jsx  # Digital rent receipt modal
```

---

## Local Setup

### Prerequisites
- Node.js 20+ & npm
- Running instance of the **KejaPay Spring Boot Backend** on `http://localhost:8080`

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variable
cp .env.example .env
# Ensure .env contains: VITE_API_URL=http://localhost:8080

# 3. Start the Vite development server on http://localhost:5173
npm run dev
```

---

## License

This project is licensed under the MIT License.
