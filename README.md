# GetMyServ RFQ

A small Request for Quotation (RFQ) assessment application built with Next.js, TypeScript, NestJS, PostgreSQL and Prisma.

## Development status

Phase 2: workspace foundation, PostgreSQL/Prisma data layer, versioned request API and automated backend integration tests are implemented. The marketplace form and listing UI are still pending. See [AGENTS.md](AGENTS.md) for the locked scope and engineering rules.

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

Verified in development against real PostgreSQL 17.12: **32 integration tests passed, 0 failed**. Coverage includes persistence, real quote counts, category and combined filtering, exact budget values, validation errors, sorting, pagination, empty results, missing requests, aggregate statistics, payload limits, CORS, security headers, Swagger and rate limiting. Browser tests and Docker Compose execution remain pending.

Dependency review: compatible NestJS, Swagger and Zod updates reduced the production dependency audit from 14 findings to 4 high-severity findings, all associated with the pinned Prisma CLI configuration dependency chain. The audit recommends a major Prisma upgrade, which has not been attempted in this phase. This remains a security review/release blocker; it is not a clean security audit.

## Limitations and AI disclosure

This is a sample-data assessment, not a public production marketplace. Creation is intentionally public; real deployment would require authentication, authorization, stronger abuse controls and a privacy review. Individual sample quotations are not exposed by the API. AI assistance was used for planning, scaffolding, schema and API implementation, and test authoring/debugging. The developer should review and understand the code before the interview.
