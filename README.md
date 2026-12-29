# GetMyServ RFQ — Marketplace V2

A small Request for Quotation (RFQ) assessment application built with Next.js, TypeScript, NestJS, PostgreSQL and Prisma.

## Development status

**V2 branch — foundation only.** The existing assessment is preserved on `main`. See [the approved V2 plan](docs/V2-PLAN.md). V2 authentication, protected mutations and new marketplace workflows are planned, not yet implemented. Do not deploy this intermediate checkpoint. V2 foundation verification: 43 backend/database tests passed (32 original + 11 new), and the populated V1 migration and repeated seed rehearsal passed on PostgreSQL 17.12. The browser suite is unchanged and was not rerun locally for this schema-only checkpoint.

The workspace, relational database, request API and responsive marketplace UI are implemented. The quality workflow checks the application against real PostgreSQL and Chromium. See [AGENTS.md](AGENTS.md) for the locked scope and engineering rules.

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

### V2 relational foundation

```mermaid
erDiagram
    USERS o|--o{ REQUESTS : owns
    USERS o|--o{ QUOTES : submits
    REQUESTS ||--o{ QUOTES : receives
    USERS ||--o{ FAVORITES : saves
    REQUESTS ||--o{ FAVORITES : saved_in
    USERS ||--o{ SESSIONS : authenticates
    USERS ||--o{ NOTIFICATIONS : receives
    QUOTES ||--o{ NOTIFICATIONS : triggers
```

Legacy ownerless requests and providerless quotations remain valid historical
records. The V2 seed uses disabled fictional accounts and updates ownership
only for known sample IDs with no owner. Account credentials and session tokens
are never included in the public request contract.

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

The original assessment uses requests and quotes. V2 adds users, favorites, sessions and notifications plus ownership and request lifecycle fields. Seed data is fictional and repeatable; the seed does not delete user-created rows.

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

Verified in development against real PostgreSQL 17.12: **43 integration tests passed, 0 failed** (32 baseline API + 11 V2 relational foundation). Coverage includes persistence, real quote counts, category and combined filtering, exact budget values, validation errors, sorting, pagination, empty results, missing requests, aggregate statistics, payload limits, CORS, security headers, Swagger and rate limiting. Docker Compose execution remains unverified in the development environment.

### Browser tests

Install Chromium with `npx playwright install chromium`. Start the application using a **separate local sample database** (e.g. the disposable Docker test service after the API tests finish). Set `DATABASE_URL` to that database before running `npm run db:setup` and `npm run dev`. Use `WEB_ORIGIN=http://127.0.0.1:3000` and `NEXT_PUBLIC_API_URL=http://127.0.0.1:4000/api/v1` for the default browser test URL.

In another terminal run:

```bash
npm run test:browser
```

The suite exercises real API calls and creates a fictional request. It does not reset data; use a freshly seeded sample database for repeatable fixture counts. Do not point it at a deployed or valuable database. Set `CAPTURE_SCREENSHOTS=1` to capture desktop and mobile screenshots during the run.

**Baseline browser results (V1):** 6 passed, 0 failed on Chromium, against a fresh PostgreSQL 17.12 sample database and the optimized Next.js build. Coverage includes request details and focus restoration, combined filtering and layouts, invalid mobile inputs, creation and reload persistence, form reset, budget-range validation, pagination, error/retry and empty states, and horizontal overflow at 320, 375, 768, 1024, 1440 and 1920 pixels. Baseline total: **38 automated tests passed** (32 integration + 6 browser). The V2 branch has 43 backend tests; the next hosted CI run will also exercise the unchanged browser checks. Formatting, lint, strict TypeScript and production builds passed. Cross-browser testing outside Chromium was not performed.

## Quality gates and dependency security

The [GitHub Actions quality workflow](.github/workflows/quality.yml) installs locked dependencies, checks dependency consistency and high/critical advisories, prepares two isolated PostgreSQL databases, runs formatting/lint/type checks, executes the API integration suite, builds both applications and runs the Chromium browser suite. Failed browser traces and screenshots are retained as workflow artifacts.

For automated browser startup, first set the loopback API/web environment variables described above, point `DATABASE_URL` at a fresh local PostgreSQL database ending in `_test`, and seed and build the application. Then run:

```bash
npm run db:setup
npm run build
PLAYWRIGHT_MANAGE_SERVERS=1 npm run test:browser
```

In PowerShell, set `$env:PLAYWRIGHT_MANAGE_SERVERS = "1"` before running the test command. This mode starts and stops the built API and web app using Playwright. It refuses a non-local database or non-loopback app URLs.

After the dependency updates, a clean `npm ci`, `npm ls --all`, initial migration and seed, formatting, lint, strict type-check, production build, 32 API integration tests and 6 managed-browser tests all passed locally on Node.js 24 and PostgreSQL 17.12. The managed test configuration also rejected a non-local database URL. The GitHub-hosted workflow and Docker Compose require separate verification.

The full `npm audit` reported zero known vulnerabilities on December 29, 2026. The Prisma CLI configuration dependency chain was remediated with targeted overrides for `deepmerge-ts` (8.0.0) and `effect` (3.22.1), keeping Prisma 6.19.3 and the database schema unchanged. The development tools and form resolver were also updated to compatible versions. The override is intentionally limited to Prisma's pinned configuration package; review/remove it when upgrading Prisma. Audit results are time-dependent and do not constitute a comprehensive security assessment.

## Limitations and AI disclosure

This is a sample-data assessment, not a public production marketplace. Creation is intentionally public; real deployment would require authentication, authorization, stronger abuse controls and a privacy review. Individual sample quotations are not exposed by the API. AI assistance was used for planning, scaffolding, schema and API implementation, frontend design and implementation (including the approved skyline design reference), and test authoring/debugging. Author: Constantine Beski J. The developer should review and understand the code before the interview.
