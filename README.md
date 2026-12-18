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

### 1. Start the full stack (Docker)

```bash
docker compose up -d --build
```

This starts the frontend at [http://localhost:3000](http://localhost:3000), the API at `http://localhost:4000`, and PostgreSQL on port `5432`. The backend applies pending Prisma migrations automatically on startup.
The frontend uses `http://localhost:4000` for browser requests and the Compose-only `http://backend:4000` address for server-side rendering.

### 2. Local development (optional)

Start only the database first:

```bash
docker compose up -d postgres
```

In one terminal, run the backend:

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

In another terminal, run the frontend:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Initial Admin Setup

For a fresh database, copy the root `.env.example` to `.env` and set a private `SEED_ADMIN_PASSWORD` with at least 8 characters before starting Docker. Then initialize the database:

```bash
docker compose up -d --build
docker compose exec backend npm run seed
```

The seed creates the initial admin only when none exists and never changes existing credentials, so restarts and redeploys are safe. Set both seed variables only for the first run; after the admin exists they are ignored. The seed never prints passwords and there is no admin registration. It also inserts the initial business profile and sample products; replace sample data with approved partner information before launch. For local backend development, set the same seed variables in `backend/.env`.

## API Overview

The landing page combines the business profile, published snack and boxed-meal products, configured social links, WhatsApp contact, and an embedded map based on the profile address. Public product listings and detail pages are limited to snack and boxed-meal categories; other categories remain manageable by the admin but are not shown to visitors. There is no cart, checkout, or online payment; customers choose a quantity and continue to WhatsApp with the product and quantity prefilled. Contact, social, and map details are managed in the business profile.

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

### Database Naming

PostgreSQL tables use readable `snake_case` names: `admins`, `products`, `gallery_images`, and `business_profile`. Database columns also use `snake_case`; Prisma and API fields retain `camelCase`. The public profile endpoint remains `/api/content` for compatibility with the frontend.

The naming migration uses in-place renames, so its rollback is the reverse set of renames; it does not drop or transform stored rows.
