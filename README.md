# Website & Social Media Marketing — Nur'Qulbi Catering

Monorepo for the promotional website project of **Nur'Qulbi Catering, Snack & Kue Kering**.

## Structure

```
Web MPTI/
├── frontend/        # Next.js + TypeScript + Tailwind CSS (deployed on Vercel)
├── backend/         # Express + TypeScript + Prisma + PostgreSQL (Docker)
└── docker-compose.yml
```

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Axios |
| Backend  | Express, TypeScript, Prisma ORM, PostgreSQL |
| Auth     | JWT (single admin account, no registration) |
| Storage  | Local `/uploads` volume (persistent across container restarts) |
| DevOps   | Docker, Docker Compose, GitHub Actions (planned) |

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose

### 1. Start database + backend (Docker)

```bash
docker compose up -d
```

This starts PostgreSQL and the API on `http://localhost:4000`.

### 2. Backend (local development, optional)

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Default Admin

Created by `npm run seed`:

- Username: `admin`
- Password: `admin123`

> Change these credentials before production deployment.

## API Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | public | Admin login |
| POST | `/api/auth/logout` | admin | Invalidate token |
| GET  | `/api/auth/me` | admin | Current session |
| GET  | `/api/products` | public | List published products |
| GET  | `/api/products/:slug` | public | Product detail |
| POST | `/api/products` | admin | Create product |
| PUT  | `/api/products/:id` | admin | Update product |
| DELETE | `/api/products/:id` | admin | Delete product |
| GET  | `/api/gallery` | public | List gallery items |
| POST/PUT/DELETE | `/api/gallery...` | admin | Manage gallery |
| GET  | `/api/content` | public | Business profile |
| PUT  | `/api/content` | admin | Update profile |
| GET  | `/api/health` | public | Health check |

## Architecture Conventions

### Frontend

- **Atomic Design**: `atoms` → `molecules` → `organisms` → `fragments` → `layouts`
- **Feature-based**: each domain (`products`, `auth`, `content`) owns its hooks, services, and types
- Pages under `src/app/` stay thin — logic lives in `features/`

### Backend

- **Vertical slice modules**: `modules/<domain>/` contains routes, controller, service, validation
- Request flow: `routes → validation → controller → service → prisma → response`
- Cross-cutting code lives in `shared/`, `middlewares/`, `lib/`
