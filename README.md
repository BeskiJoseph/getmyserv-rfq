# GetMyServ RFQ

A small Request for Quotation (RFQ) assessment application built with Next.js, TypeScript, NestJS, PostgreSQL and Prisma.

## Development status

Phase 3: the workspace, relational database, request API and responsive marketplace UI are implemented. See [AGENTS.md](AGENTS.md) for the locked scope and engineering rules.

## Features

- Browse persisted service requests with their actual quotation counts.
- Create a request with shared client/server validation and clear field errors.
- Combine category, city, keyword and budget filters; sort and paginate results.
- Open request details using a shareable URL, and switch between list and grid layouts.
- See real marketplace totals, loading, empty, retry and submission feedback.

## Screenshots

Actual screenshots of the production build connected to the seeded PostgreSQL database:

![Desktop marketplace](docs/screenshots/desktop.jpg)

| Mobile creation form                             | Mobile request list                         |
| ------------------------------------------------ | ------------------------------------------- |
| ![Mobile form](docs/screenshots/mobile-form.jpg) | ![Mobile list](docs/screenshots/mobile.jpg) |

## Architecture

```text
apps/web/             Next.js UI, components, feature query hooks
apps/api/             NestJS feature modules, centralized Prisma service
apps/api/prisma/      Schema, migration and repeatable sample seed
packages/shared/      Common runtime schemas, constraints and API contracts
```

```mermaid
erDiagram
    REQUESTS ||--o{ QUOTES : receives
    REQUESTS {
        uuid id PK
        string title
        string category
        decimal budget
        string city
        string description
        datetime created_at
        datetime updated_at
    }
    QUOTES {
        uuid id PK
        uuid request_id FK
        string provider_name
        decimal amount
        int delivery_days
        datetime created_at
    }
```

## Local development

Requirements: Node.js 22 or later, npm, and Docker Compose (or an existing local PostgreSQL 17 instance).

```bash
npm ci
cp .env.example .env
docker compose up -d --wait postgres
npm run db:setup
npm run dev
```

- Web: http://localhost:3000
- API and database health: http://localhost:4000/api/v1/health
- Swagger UI: http://localhost:4000/api/docs

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

The database contains two domain tables, requests and quotes, linked by a foreign key. Seed data is fictional and repeatable; the seed does not delete user-created rows.

## API

All domain routes are under `/api/v1`. Monetary amounts are returned as exact AED decimal strings (no floating-point rounding).

| Method | Path            | Purpose                               |
| ------ | --------------- | ------------------------------------- |
| POST   | `/requests`     | Create a request                      |
| GET    | `/requests`     | List with pagination and filters      |
| GET    | `/requests/:id` | Request details                       |
| GET    | `/categories`   | Supported categories                  |
| GET    | `/cities`       | Supported cities                      |
| GET    | `/stats`        | Database-derived aggregate statistics |
| GET    | `/health`       | Database readiness                    |

Example creation:

```json
{
  "title": "Website development",
  "category": "IT & Technology",
  "budget": "5000.00",
  "city": "Dubai"
}
```

Send this JSON to `POST http://localhost:4000/api/v1/requests`. The response is the created request with `quoteCount: 0`. Numeric JSON budgets are also accepted if they satisfy the same precision and range validation.

List example: `GET /api/v1/requests?city=Dubai&search=website&minBudget=1000&sort=latest&page=1&limit=12`. Category, city, search, minBudget, maxBudget and sort may be combined. Sort values: latest, oldest, budget-asc, budget-desc, most-quoted. The response contains `data` and `meta` (page, limit, total, totalPages). The default page size is 12; maximum is 50. Errors return statusCode, code, message, requestId, and field-specific errors when applicable.

The request module centralizes Prisma filters, ordering, public field selection and response mapping. The shared workspace package defines validation, limits and contracts used by both applications. The API uses Helmet, a configured browser origin, request IDs, rate limiting (120/minute globally per route/client, with a stricter 30/minute create limit), and a 32 KB JSON body limit. The in-memory limiter is per process; it is not distributed abuse protection.

## Automated tests

Start a separate, empty database:

```bash
docker compose --profile test up -d --wait postgres-test
npm test
```

The test command generates the client, applies migrations to `TEST_DATABASE_URL`, and runs Jest/Supertest integration tests. Tests require a database whose name ends in `_test`, refuse an occupied database, and remove only their own fixture rows. They do not reset the application database.

Verified in development against real PostgreSQL 17.12: **32 integration tests passed, 0 failed**. Coverage includes persistence, real quote counts, category and combined filtering, exact budget values, validation errors, sorting, pagination, empty results, missing requests, aggregate statistics, payload limits, CORS, security headers, Swagger and rate limiting. Docker Compose execution remains unverified in the development environment.

### Browser tests

Install Chromium with `npx playwright install chromium`. Start the application using a **separate local sample database** (e.g. the disposable Docker test service after the API tests finish). Set `DATABASE_URL` to that database before running `npm run db:setup` and `npm run dev`. Use `WEB_ORIGIN=http://127.0.0.1:3000` and `NEXT_PUBLIC_API_URL=http://127.0.0.1:4000/api/v1` for the default browser test URL.

In another terminal run:

```bash
npm run test:browser
```

The suite exercises real API calls and creates a fictional request. It does not reset data; use a freshly seeded sample database for repeatable fixture counts. Do not point it at a deployed or valuable database. Set `CAPTURE_SCREENSHOTS=1` to capture desktop and mobile screenshots during the run.

**Verified browser results:** 6 passed, 0 failed on Chromium, against a fresh PostgreSQL 17.12 sample database and the optimized Next.js build. Coverage includes request details and focus restoration, combined filtering and layouts, invalid mobile inputs, creation and reload persistence, form reset, budget-range validation, pagination, error/retry and empty states, and horizontal overflow at 320, 375, 768, 1024, 1440 and 1920 pixels. Total: **38 automated tests passed** (32 integration + 6 browser). Formatting, lint, strict TypeScript and production builds passed. Cross-browser testing outside Chromium was not performed.

Dependency review: compatible NestJS, Swagger and Zod updates reduced the production dependency audit from 14 findings to 4 high-severity findings, all associated with the pinned Prisma CLI configuration dependency chain. The audit recommends a major Prisma upgrade, which has not been attempted in this phase. A repeat audit after Phase 3 confirms the same four findings and no new production dependency findings. This remains a security review/release blocker; it is not a clean security audit.

## Limitations and AI disclosure

This is a sample-data assessment, not a public production marketplace. Creation is intentionally public; real deployment would require authentication, authorization, stronger abuse controls and a privacy review. Individual sample quotations are not exposed by the API. AI assistance was used for planning, scaffolding, schema and API implementation, frontend design and implementation (including the approved skyline design reference), and test authoring/debugging. Author: Constantine Beski J. The developer should review and understand the code before the interview.
