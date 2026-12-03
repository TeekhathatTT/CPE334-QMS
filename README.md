# Queue and Service Management System (QMS)

QMS is a high-reliability queue and service management application for service counters. It supports customer queue registration, personal ticket tracking, and operator-managed service workflows in strict FIFO order with transactional concurrency control.

## Documentation Set

- [docs/srs.md](docs/srs.md) — Software Requirements Specification & domain narrative
- [docs/features.md](docs/features.md) — Feature inventory & delivery status
- [docs/traceability.md](docs/traceability.md) — Requirement-to-feature-to-test traceability
- [docs/system-sds.md](docs/system-sds.md) — System Design Specification, logical model, and integrity rules
- [docs/sprints/plan.md](docs/sprints/plan.md) — Sprint plans & execution schedule
- [docs/sprints/sprint-1/api-spec.md](docs/sprints/sprint-1/api-spec.md) — Sprint 1 REST API specification
- [docs/sprints/sprint-1/ui-spec.md](docs/sprints/sprint-1/ui-spec.md) — User interface workflow specification
- [docs/sprints/sprint-1/tests.md](docs/sprints/sprint-1/tests.md) — Test specifications and acceptance criteria
- [docs/sprints/sprint-2/](docs/sprints/sprint-2/) and [docs/sprints/sprint-3/](docs/sprints/sprint-3/) — Sprint 2 and Sprint 3 API, UI and test specifications, completion tables and evidence
- [docs/features/](docs/features/) — Feature-level SDS contracts (F-07 to F-13)
- [docs/labs/lab-05/deployment.md](docs/labs/lab-05/deployment.md) — GCP deployment, release runbook (§13, §14), rollback and restore

---

## Architecture & Layout

```
.
├── docker-compose.yml       # Local PostgreSQL database container configuration
├── .env.example             # Documented environment variables matching Section 7 of system-sds.md
├── package.json             # Root npm workspace manifest (server & client)
├── server/                  # Backend service
│   ├── prisma/
│   │   ├── schema.prisma    # PostgreSQL Prisma schema with enums, models & relations
│   │   ├── migrations/      # DDL migrations including custom CHECKs and partial UNIQUE index
│   │   └── seed.ts          # Idempotent seed script (upsert)
│   ├── src/
│   │   ├── app.ts           # Production Express application (base middlewares & error handling)
│   │   ├── server.ts        # Server entry point
│   │   ├── db.ts            # Prisma client instance (supports isolated test DB)
│   │   ├── middleware/      # RequestId, RequestLogger, UUIDv4 validator, Zod validator, Auth/RBAC
│   │   └── errors/          # Standard AppError and SDS-conforming error codes
│   └── tests/               # Vitest real database integration test suite
└── client/                  # Frontend SPA
    ├── src/                 # React 18, Vite, TypeScript, and Tailwind CSS
    └── vite.config.ts       # Vite config with API proxy
```

---

## Clean Checkout & Local Setup Guide

Follow these steps to run a clean checkout and verify the foundational setup:

### 1. Prerequisites
- **Node.js**: v20 or higher (v24 LTS recommended)
- **npm**: v10 or higher
- **Docker & Docker Compose** (for local PostgreSQL container) OR a local PostgreSQL 16+ instance.

### 2. Clone and Configure Environment
Clone the repository and copy the environment configuration:
```bash
# Configure environment variables (run from the repository root after cloning)
cp .env.example .env
cp .env.example server/.env
cp .env.example server/.env.test
```

> [!IMPORTANT]
> **Never commit session secrets or use placeholder keys in production.** Generate your own cryptographically secure secret (minimum 32 characters) for `SESSION_SECRET` rather than copying default keys:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

Ensure `.env` matches your local database credentials. Use `127.0.0.1` rather than `localhost`: on Windows, `localhost` can resolve to the IPv6 address `::1` first and Prisma then reports `P1001: Can't reach database server` (found in the clean-checkout rehearsal, `docs/sprints/sprint-3/evidence/clean-checkout-rehearsal.txt`):
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/qms_db?schema=public
TEST_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/qms_test_db?schema=public
SESSION_SECRET=<YOUR_GENERATED_SECURE_RANDOM_SESSION_SECRET_AT_LEAST_32_CHARS>
CORS_ORIGIN=
```

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No (default `3000`) | HTTP API listen port |
| `NODE_ENV` | Yes | `development`, `test`, or `production` |
| `DATABASE_URL` | Yes | PostgreSQL connection string for the app, migrations, and seed. There is no built-in default; the server refuses to start without it. |
| `TEST_DATABASE_URL` | For tests | Separate database used when `NODE_ENV=test`. Tests delete all rows, so they refuse to run if this is missing or equals `DATABASE_URL`. |
| `SESSION_SECRET` | Yes | At least 32 characters. The server refuses to start with a missing, short, or placeholder value. |
| `CORS_ORIGIN` | No | Comma-separated origins allowed to call the API cross-origin. Empty means same-origin only (the Vite dev proxy is same-origin). |

### 3. Start PostgreSQL Database
Using Docker Compose:
```bash
docker compose up -d
```
Verify PostgreSQL is ready to accept connections on port `5432`.

On first start, the container creates both `qms_db` (development) and `qms_test_db` (tests) via `docker/postgres-init/`. Init scripts only run on an empty volume; if you created the volume before this script existed, run `docker compose down -v` and start again, or create the database manually with `docker exec qms-postgres createdb -U postgres qms_test_db`.

### 4. Install Dependencies & Generate Prisma Client
From the repository root:
```bash
npm install
npm run prisma:generate
```

### 5. Apply Database Migrations
Run the initial migration containing all database models, foreign keys, CHECK constraints, and partial unique indexes:
```bash
# Apply migrations to development database
npm run migrate

# Apply migrations to the isolated test database (reads TEST_DATABASE_URL; works in bash and PowerShell)
npm run migrate:test
```

### 6. Seed Initial Data (Idempotent)
Execute the seed script to provision test accounts and queues:
```bash
npm run seed
```

This provisions:
- **Default Password**: `Password123!` (salted bcrypt, 10 rounds), used only when `NODE_ENV` is `development` or `test` and `SEED_PASSWORD` is not set. Any other environment (for example Cloud SQL) refuses to seed without a private `SEED_PASSWORD` (at least 12 characters, set in the shell, never committed).
- **Customer Accounts (RFC 4122 UUIDv4)**:
  - `customer1@example.com` (`11111111-1111-4111-8111-111111111111`, Role: `CUSTOMER`, Status: `ACTIVE`)
  - `customer2@example.com` (`22222222-2222-4222-8222-222222222222`, Role: `CUSTOMER`, Status: `ACTIVE`)
- **Operator Accounts (RFC 4122 UUIDv4)**:
  - `operator1@example.com` (`33333333-3333-4333-8333-333333333333`, Role: `OPERATOR`, Status: `ACTIVE`)
  - `operator2@example.com` (`44444444-4444-4444-8444-444444444444`, Role: `OPERATOR`, Status: `ACTIVE`)
- **Service Queues (RFC 4122 UUIDv4)**:
  - `General Inquiry Desk` (`aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`, `OPEN`, `lastQueueNumber: 0`)
  - `Specialized Consultation` (`bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb`, `CLOSED`, `lastQueueNumber: 0`)
- **Operator Assignment**:
  - `operator1` assigned to `General Inquiry Desk` only (`operator2` unassigned).

*Note: Repeated runs of `npm run seed` will preserve any advanced `lastQueueNumber` counter without resetting it to 0, maintaining the non-decreasing invariant specified in SDS §3.2.*

---

## Running Development Servers

To start both server and client development servers:
```bash
# Start backend API (runs on http://localhost:3000)
npm run dev:server

# In a separate terminal, start frontend client (runs on http://localhost:5173)
npm run dev:client
```

---

## Authentication (local development)

- Sign in at `http://localhost:5173/login` with a seeded account from `server/prisma/seed.ts`: `customer1@example.com`, `customer2@example.com` (CUSTOMER) or `operator1@example.com`, `operator2@example.com` (OPERATOR). The development-only password is `Password123!` (see step 6). Never use it outside local development.
- Customers land on `/customer` (customer queue screens, Issue #5), operators on `/operator` (a placeholder until Issue #6).
- A successful `POST /api/auth/login` sets two cookies, both valid for 8 hours:
  - `qms_session`: the session token (`HttpOnly`, `SameSite=Lax`, `Secure` in production). The database stores only an HMAC of it.
  - `qms_csrf`: the CSRF token for that session (`SameSite=Lax`, readable by JavaScript).
- The client reads `qms_csrf` and sends it as the `X-CSRF-Token` header on every non-GET request (logout and all later mutations). `GET /api/auth/me` re-issues the cookie after a page reload. Missing or wrong token: `403 FORBIDDEN`; missing or expired session: `401 UNAUTHORIZED`.

---

## Customer flow (local development)

1. Start the API and the client (`npm run dev:server`, `npm run dev:client`) and open `http://localhost:5173/login`.
2. Sign in as `customer1@example.com` (development password from step 6). You land on `/customer`.
3. **Available Queues** (default tab) lists only `OPEN` queues. Select **Join Queue** on "General Inquiry Desk". The button shows `Joining queue...` until the request finishes, then a panel shows the queue name, your queue number, and the status `Waiting`. "Specialized Consultation" is `CLOSED` and is not listed.
4. Select **View details** (or open **My Active Tickets** and select **View details** on the ticket) to open `/customer/entries/:id`. It shows the queue number, queue name, status, timestamps, and a message such as "You are next" or "Currently waiting. 2 people ahead of you."
5. Status refreshes automatically every 10 seconds while the page is visible (My Active Tickets tab and the detail page; the detail page stops once the entry is `Completed`). Use **Refresh** to re-fetch at any time. Until the operator screens (Issue #6) exist, status changes can only be seen by changing the row in the development database.
6. Joining the same queue again shows "You already have an active entry in this queue." Opening another customer's entry id shows only "We couldn't find that queue entry."

---

## Running Tests & Typechecks

Execute tests across the test suite:
```bash
# Run Vitest test suite against real isolated test database (qms_test_db)
npm run test

# Run the client (React) test suite: Vitest + jsdom + React Testing Library, no database needed
npm run test:client

# Run TypeScript type checking across both production and test files
npm run typecheck --workspace=server
npx tsc --noEmit --project client/tsconfig.json

# Run browser end-to-end tests (Playwright; starts its own API on :3000 and client on :5173 against TEST_DATABASE_URL)
npx playwright install            # first time only
npm run test:e2e                  # Chromium
npm run test:e2e:all-browsers     # Chromium, Firefox and WebKit

# Run production build
npm run build

# Start production server
npm start --workspace=server
```

Tests require `server/.env.test` with `TEST_DATABASE_URL` and a migrated test database (`npm run migrate:test`). Every test file resets and re-seeds that database, so test files run sequentially.

---

## Status
*Updated 2026-12-02 (issue #80). The previous text described Sprint 1 issue #2 only: "Branch `feature/sprint1/2-project-foundation` implements Issue #2 (Project Foundation and Database Setup), conforming strictly to the Sprint 1 SRS, SDS, API Specification, and Test Specification."*

- Released on `main`: Sprint 1 (`sprint1-accepted`), Sprint 2 F-07 to F-10 (`v2.0`) and F-11 (`v2.1-rc1`). Release history: [deployment.md §13.3](docs/labs/lab-05/deployment.md).
- In progress for the final release (`v3.0`, due 13 December 2026): F-12 appointment booking and F-13 hardening. Current status per acceptance criterion: [docs/traceability.md](docs/traceability.md).
- Database migrations: run `npm run migrate` after pulling; the F-12 migration adds two tables and changes no existing table. On Cloud SQL, follow [deployment.md §14.1](docs/labs/lab-05/deployment.md).
