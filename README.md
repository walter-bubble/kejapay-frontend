KejaPay Web

The web frontend for KejaPay, a rental management platform for Kenya. Tenants view their unit, receive monthly rent invoices and pay by M-Pesa STK Push. Landlords manage units, assign tenants, generate invoices and track what is collected, outstanding and overdue.

It talks to the KejaPay Spring Boot API (with the security-starter and PaymentKit libraries).

Features

Public

Editorial landing page, How It Works and Landlords pages
Vacant Rooms listing with search and sort by rent

Accounts

Register as Tenant or Landlord (phone numbers like 0712…, +254… or 254… are normalised)
Log in with JWT, role-based redirects, automatic logout when the token expires

Landlord dashboard

Summary of collected, outstanding and overdue rent
Add, edit, delete and vacate units
Assign a tenant by email or phone, with suggestions as you type
Generate invoices for a month and filter them by status

Tenant dashboard

Assigned unit and landlord contact
Rent due, with Pay with M-Pesa: sends the STK prompt, then polls the payment status every 5 seconds for up to about 2 minutes
Payment history and digital receipts
Tech stack
React 19 and React Router 7
Vite 7
Tailwind CSS 4
Vitest
Getting started

Prerequisites: Node.js 20.19+ (or 22.12+) and the KejaPay backend running.

bash
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run dev

The app runs at http://localhost:5173.

Environment variables
Variable	Default	Description
VITE_API_URL	http://localhost:8080	Base URL of the KejaPay API

Vite reads this at build time, so set it before running npm run build for production.

Scripts
Command	What it does
npm run dev	Start the dev server
npm run build	Production build into dist/
npm run preview	Serve the production build locally
npm test	Run the unit tests
Backend requirements
CORS must allow the frontend origin (http://localhost:5173 in development, your real domain in production).
Login is POST /api/auth/login with { emailAddress, password } and returns { accessToken, tokenType, expiresIn }. All other endpoints return { success, message, data }.
Payments: the backend must be able to receive the M-Pesa callback on a public HTTPS URL (use ngrok or similar in development). The frontend only shows a payment as complete once the backend reports it.
Public vacant rooms: GET /api/public/units is expected to return [{ id, propertyName, unitNumber, monthlyRent, landlordName }] without authentication. Until it exists, only logged-in tenants see rooms (through GET /api/units).
Endpoints used
Area	Endpoints
Auth	POST /api/auth/login, POST /api/auth/register, GET /api/auth/me
Units	GET /api/units, GET /api/units/my-unit, POST /api/units, PUT /api/units/{id}, DELETE /api/units/{id}, PUT /api/units/{id}/assign, PUT /api/units/{id}/vacate
Tenants	GET /api/users/tenants?search=
Invoices	GET /api/invoices, GET /api/invoices/summary, POST /api/invoices/generate, GET /api/invoices/{id}/receipt
Payments	POST /api/payments/pay-invoice, GET /api/payments/{reference}/status
Project structure
src/
├── components/     Navbar, Footer, Field, Modal, Pill, Photo, RequireAuth, HomeSections
├── context/        AuthContext: token, current user, sign in and out
├── lib/
│   ├── api.js      fetch client, ApiError, token storage, login
│   ├── format.js   currency, dates, phone normalisation
│   └── lib.test.js unit tests
└── pages/
    ├── Home, Rooms, HowItWorks, Landlords, Login, Register, NotFound
    ├── landlord/   LandlordDashboard
    └── tenant/     TenantDashboard, PayDialog, ReceiptDialog
How auth works

The JWT is stored in localStorage. On load the app reads it, checks that it has not expired and fetches the profile from /api/auth/me. Any 401 response clears the token. There is no refresh token, so users log in again after the token expires (1 hour by default).

Images

Add your own photos to public/images/:

File	Used for
hero.jpg	Home page hero (portrait, about 4:5)
room.jpg	Preview card and room cards (square works best)

A neutral placeholder is shown until they exist.

Deployment
Set VITE_API_URL to your production API and run npm run build.
Serve the dist/ folder from any static host.
Configure the host to fall back to index.html for unknown paths, otherwise refreshing a route such as /tenant will return a 404.
Add the production domain to the backend's allowed CORS origins.
Known limitations
No forgot-password or profile pages (the backend has no reset flow yet)
No refresh token
Landlords cannot view individual receipts
No end-to-end or component tests; the unit tests cover the API client and formatters
Landlord payouts are not part of the app: rent is collected through the platform's M-Pesa shortcode
Contributing
Create a branch: git checkout -b feature/your-change
Make your changes and run npm run build and npm test
Open a pull request
