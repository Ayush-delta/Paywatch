# Paywatch

**Know where your recurring money goes.**  
Paywatch is a full-stack recurring expense and subscription tracking platform built with **Next.js 14**, **Express + TypeScript**, **PostgreSQL (Prisma)**, **MongoDB (Mongoose)**, **Redis + BullMQ**, and **Razorpay Subscriptions**.

---

## Architecture Overview

Paywatch separates personal financial tracking from billing/payment records using polyglot persistence:

- **`frontend/`** — Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Zustand, TanStack Query, Framer Motion
- **`backend/`** — Node.js, Express, TypeScript, Zod validation, Pino logging, Jest (`ts-jest`)
- **PostgreSQL (`Prisma`)** — Users, sessions, tracked subscriptions, subscription events, invoices, ledger entries, transactions, notifications, activity & security logs
- **MongoDB (`Mongoose`)** — Paywatch Premium billing customers, recurring subscriptions, payment receipts, payment attempts, billing audit events, and webhook idempotency records
- **Redis + BullMQ** — Rate limiting, token revocation, renewal reminders, and dunning background jobs
- **Razorpay Subscriptions API** — Monthly recurring billing (₹199/month), HMAC-SHA256 signature verification, and webhook lifecycle sync

---

## Free vs. Premium Feature Gating

Entitlements are enforced centrally on both the backend (`requireFeature(featureKey)` middleware + `EntitlementService`) and frontend (`PremiumFeatureGuard` + `UpgradeModal`):

| Capability | Free Tier | Paywatch Premium (₹199/mo) |
|---|---|---|
| Overview Dashboard & Spend Summary | Included | Included |
| Tracked Subscriptions | Up to **4** active | **Unlimited** |
| Upcoming Renewal Calendar (`/calendar`) | Locked | Included |
| Transaction History (`/transactions`) | Locked | Included |
| Recurring Detection (`/detection/recurring-candidates`) | Locked | Included |
| Advanced Insights (`/insights`) | Locked | Included |
| Settings, Billing, Privacy Export & Account Deletion | Included | Included |

---

## Project Structure

```text
paywatch/
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # SQL migrations (0001_paywatch_production, 0002_remove_stripe_add_razorpay_token)
│   │   └── schema.prisma      # Pooled + direct PostgreSQL datasource & relational models
│   ├── src/
│   │   ├── config/            # Env validation (Zod), Prisma, MongoDB, Redis
│   │   ├── controllers/       # Auth, subscriptions, billing, webhooks, finance, insights, users, privacy
│   │   ├── jobs/              # BullMQ renewal & dunning workers
│   │   ├── middlewares/       # JWT auth, requireFeature() gating, rate limiting, WAF, idempotency
│   │   ├── models/billing/    # Mongoose schemas for billing records
│   │   ├── repositories/      # Billing repositories (MongoDB with in-memory test fallback)
│   │   ├── routes/            # Versioned REST routes (/api/v1/*)
│   │   ├── services/          # Auth, entitlements, Razorpay provider, billing reconciliation, detection
│   │   └── tests/             # Jest test suites
│   └── jest.config.cjs
├── frontend/
│   ├── app/
│   │   ├── (auth)/            # Login, register, forgot-password, reset-password
│   │   ├── (dashboard)/       # Overview, subscriptions, calendar, transactions, insights, billing, settings
│   │   └── onboarding/        # Multi-step onboarding & subscription discovery wizard
│   ├── components/            # Dashboard cards, billing upgrade modal & guards, onboarding steps
│   ├── lib/                   # API client, Razorpay checkout hook, service wrappers
│   └── store/                 # Auth, entitlement, and onboarding Zustand stores
├── docker-compose.yml         # Local PostgreSQL (port 5433) and Redis (port 6379)
└── .gitignore
```

---

## Quick Start

### 1. Start Local Infrastructure (Optional if using Neon + hosted Redis)

```bash
docker compose up -d
```

This starts PostgreSQL on port `5433` and Redis on port `6379`.

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
npm install
```

Update `backend/.env` with your values:
- `DATABASE_URL` & `DATABASE_URL_POOLED` (PostgreSQL / Neon connection strings)
- `MONGODB_URI` (MongoDB connection string)
- `REDIS_HOST` & `REDIS_PORT`
- `JWT_SECRET` & `JWT_REFRESH_SECRET` (minimum 32 characters each)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and optional `RAZORPAY_PLAN_ID`
- Optional email delivery (`RESEND_API_KEY`, `EMAIL_FROM`, `SUPPORT_EMAIL`)

Apply Prisma migrations and start the backend API:

```bash
npx prisma migrate deploy
npx prisma generate
npm run dev
```

The API server runs at `http://localhost:5001` (or the `PORT` configured in `.env`).

### 3. Configure & Start Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Ensure `frontend/.env.local` sets:
```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX
```

The web app runs at `http://localhost:3000`.

---

## Testing & Verification

### Backend (Jest & TypeScript)

```bash
cd backend
npm run typecheck          # TypeScript check
npm test                   # Run all Jest suites
npm run test:entitlements  # Feature gating & Free vs Premium quotas
npm run test:billing       # Billing repositories, signatures, webhook idempotency
npm run test:subscription  # Razorpay recurring subscription lifecycle
npm run test:postgres      # Neon/PostgreSQL migrations, invoices, events & cascades
```

### Frontend

```bash
cd frontend
npx tsc --noEmit           # TypeScript check
npm run build              # Production Next.js build (run when dev server is stopped)
```

---

## Key API Areas (`/api/v1`)

- `/auth` — Registration, login, token refresh, logout, password reset
- `/users` — Profile, password update, active session management, entitlements (`/users/entitlements`), support tickets (`/users/support`), account deletion
- `/subscriptions` — CRUD, pause/resume/cancel, upcoming renewals (`/subscriptions/upcoming-renewals`)
- `/billing` — Checkout session (`/billing/checkout`), payment signature verification (`/billing/verify`), cancel, reconcile, unified invoices & PDF receipts (`/billing/invoices`, `/billing/invoices/:id/pdf`)
- `/webhooks/razorpay` — Raw-body HMAC-SHA256 verified subscription lifecycle webhook handler
- `/transactions`, `/insights`, `/detection/recurring-candidates`, `/dashboard`, `/activity`, `/notifications`, `/payment-methods`, `/financial-connections`, `/privacy`
