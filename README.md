# Paywatch Platform

Clean separate architecture for Paywatch Customer Portal:
- **`paywatch/frontend/`**: Next.js 15 (App Router) + TypeScript + Tailwind CSS Customer Portal.
- **`paywatch/backend/`**: Express + TypeScript + Prisma ORM (PostgreSQL) + Redis + BullMQ API service.

---

## 🚀 Quick Start Guide

### 1. Start Infrastructure (PostgreSQL & Redis)
```bash
cd paywatch
docker-compose up -d
```

### 2. Start Backend API Service
```bash
cd paywatch/backend
npm install
npx prisma db push
npm run dev
```
The API server will run at `http://localhost:5000`.

### 3. Start Frontend Customer Portal
```bash
cd paywatch/frontend
npm install
npm run dev
```
The customer portal will run at `http://localhost:3000`.
