# AGENTS.md

> **V2 branch:** Follow [docs/V2-PLAN.md](docs/V2-PLAN.md) for the explicitly approved marketplace scope. General engineering, validation, test and delivery rules below remain mandatory. Where this document describes the original assessment-only restrictions, the V2 plan supersedes those restrictions on this branch only. Keep `main` unchanged, do not deploy or merge without approval, and never present an unfinished V2 as secure.

## 1. Mission and scope

Build GetMyServ's Junior Full Stack Developer RFQ assessment as a small, production-quality, sample-data application. Target the published rubric: features 30, API/database 25, code quality 20, tests 15, design/README 10. The expected work budget is about four hours; prioritize the requirements before enhancements. Never claim a guaranteed score.

### Mandatory acceptance criteria
- Next.js + TypeScript page with a request list and creation form.
- Required fields: title, category, budget (AED), city.
- NestJS REST API with creation, listing and category filtering.
- PostgreSQL + Prisma; the baseline two domain tables (requests and quotes) remain linked by a one-to-many foreign key relationship. V2 adds the four approved domain tables.
- Display real quotation counts from the database; new requests start at zero.
- Clear field-level errors and responsive mobile UI.
- At least three meaningful automated tests.
- GitHub repository, reproducible setup instructions, optional live link, sample data only, honest AI disclosure, and a roughly three-minute screen recording. Attach the CV if required and reply within the employer's three-day window.

### Enhancements (only after the core passes)
Optional description, keyword search, combined category/city/budget filters, sorting, bounded pagination, request details, shareable URLs, local-storage favorites and recently viewed requests, grid/list view, database-derived statistics. Drop enhancements before compromising core quality or tests.

### Out of scope
Admin, payments, real customer data, file uploads, messaging, quote acceptance, external services and real deployment. V2 authentication, ownership, quote submission, favorites, sessions and notifications are explicitly approved. Do not add other domain tables without explicit approval.

## 2. Stack and architecture

Use npm workspaces: apps/web (Next.js, TypeScript, Tailwind, shadcn/ui, React Hook Form, Zod, TanStack Query); apps/api (NestJS and Prisma); packages/shared (runtime schemas, constants, contracts). PostgreSQL via Docker Compose; Jest/Supertest for backend tests, Playwright for browser tests where time permits. Use Swagger and GitHub Actions if feasible. Pin compatible dependencies and commit one lockfile. Avoid microservices, Redis, queues, heavyweight monorepo tooling and unnecessary libraries.

Organize by feature. Keep controllers thin, services responsible for business logic, and reusable DB queries near their feature. Use dependency injection. Shared packages must remain free of browser-only, Node-only and ORM internals where imported by both apps.

## 3. Non-negotiable code rules

- Plan each change, inspect existing code and instructions, then implement the smallest correct solution.
- Apply DRY, KISS, SOLID where useful, separation of concerns and single source of truth. Centralize shared logic, not everything in one file.
- Strict TypeScript; avoid any, unsafe assertions, ignored errors, dead code, circular imports and unnecessary abstractions.
- Validate untrusted inputs at runtime. Shared types are not a substitute for validation.
- Explicitly map accepted fields; never pass arbitrary request bodies to Prisma.
- Use descriptive names, small cohesive functions/components, consistent formatting and comments explaining non-obvious decisions.
- Keep actual implementation, tests and documentation aligned. Never invent working features, results or metrics.
- No hardcoded secrets, production mock responses, decorative nonfunctional controls, or unrelated modifications.
- Prefer reusable existing functions over duplicated implementation. Do not change public contracts casually.

### Centralization map
- Categories, cities, limits and shared validation: packages/shared.
- API types/contracts: packages/shared.
- HTTP client and error normalization: one web API client; feature query hooks reuse it.
- Query keys: centralized per feature; invalidate relevant lists/statistics after creation.
- Currency formatting, pagination and other repeated conversions: focused reusable utilities.
- Favorites: a centralized authenticated API feature and query hook; never store authenticated favorites as authoritative local storage.
- UI: reusable inputs, buttons, dialogs, cards, error/empty/loading components and design tokens.
- API configuration: one validated environment configuration module.
- API error handling: one global exception filter with consistent status/code and field errors.
- Logging/security middleware: centralized bootstrap/configuration, never repetitive endpoint logic.
- Database connection: one injected PrismaService per API process; manage lifecycle centrally.
- Database queries: reusable filtering/sorting/select/count helpers in the request feature; add a repository only if it meaningfully reduces duplication.
- Authentication: implement centralized guards, decorators, session service, CSRF validation and ownership policies, not copied checks. Protect all V2 mutations before release.

## 4. Database rules

- Requests: UUID id, title, category, budget, city, optional description, createdAt, updatedAt.
- Quotes: UUID id, requestId foreign key, sample provider name, amount, optional delivery estimate, createdAt.
- Money is PostgreSQL Decimal(12,2); positive amounts and suitable database constraints. Do not calculate money with floating-point arithmetic. Define a consistent decimal-string API representation and validate precision/range without silently rounding.
- Use explicit foreign key behavior, index quote requestId and query-relevant request fields; add indexes based on query needs, not speculation.
- Use Prisma relational _count or equivalent bounded aggregation; avoid N+1 queries and fetching private quote fields for public counts.
- Use deterministic ordering with a stable tie-breaker for pagination. Validate allowed filters/sort values and maximum page size.
- Use parameterized ORM queries. Never concatenate user input into raw SQL.
- Commit migrations and deterministic, repeatable sample seed data. Never seed real customer information.
- Use transactions for dependent writes; avoid needless transactions for simple reads.
- Integration tests use a separate PostgreSQL database. Never reset or destroy a deployed database.

## 5. API contracts and security

Required: POST /api/v1/requests (201), GET /api/v1/requests (200), GET /api/v1/requests?category=... (200). List responses expose request fields and real quoteCount. Add optional detail, categories, cities, stats and health endpoints only as implemented. Document payloads, pagination and status codes consistently.

- Central runtime validation for body, path and query parameters; reject malformed budgets, empty/whitespace titles, invalid category/city values and unsupported query options with clear messages.
- Use consistent JSON errors with statusCode, code, message and optional field errors. Map known database errors; do not expose stack traces.
- Configure Helmet, explicit permitted CORS origins, rate limiting, payload limits and validated environment variables.
- Log useful request/error context without credentials or sensitive information.
- The original assessment request-creation endpoint is public. In V2 it must require authentication and assign ownership server-side. Until the security phase is complete, treat the branch as an intermediate checkpoint, not deployable or production-ready for real data.
- Do not publish secrets, personal details, CVs or employer correspondence in the public repository.

## 6. UI rules

Follow the approved dashboard direction: premium original RFQ marketplace, navy #0F172A, blue #2563EB, background #F8FAFC, white surfaces, secondary text #64748B, consistent typography and spacing. Use mobile-first layout. Provide an accessible request creation form on the marketplace page (inline or accessible modal), clear labels, error messages, keyboard navigation, focus management and touch-friendly controls. Verify contrast and avoid horizontal overflow.

Never display invented statistics; derive counts from persisted data. Provide loading, empty, failure/retry and confirmation states. Prevent duplicate submissions while a request is pending. Refresh relevant data after successful writes. Show budgets in AED. Keep filter state coherent across pagination and URL navigation. Add no inert links/buttons, false login screens or pretend quote workflows.

## 7. Testing and quality gates

Minimum three automated integration tests: successful creation persisted with zero quotes; category filtering; actual relational quotation count. Also prioritize invalid input rejection. Target ~20 meaningful unit, integration and browser tests if time allows.

Cover malformed/blank fields, zero/negative/over-precision/overflow budgets, unexpected fields, invalid query parameters, not-found details if implemented, empty results, sorting/pagination if implemented, and mobile creation/validation. Test database integrity and reset only isolated test data. Avoid flaky sleeps; use deterministic fixtures. Do not weaken assertions or hide failures. Report any skipped or unrun tests honestly.

Before release run dependency install from lockfile, schema validation/migrations, formatting, lint, strict type-check, automated tests and production builds. Verify desktop/mobile UI, failure states and README setup from a clean environment. CI should enforce implemented gates. Record actual commands, outcomes and limitations; never report an unexecuted check as passing.

## 8. Execution and delivery

1. Initialize workspace/shared package and configuration.
2. Implement database migrations and sample seed.
3. Implement/verify mandatory API and integration tests.
4. Implement responsive frontend and end-to-end core flow.
5. Add advanced features only with remaining time.
6. Review security, reuse, quality gates and edge cases.
7. Finish README, attempt deployment, smoke-test if deployed, and prepare recording.

README must include actual screenshots when available, overview, verified setup commands, env.example, migration/seed instructions, API examples, ER diagram, architecture choices, test commands and actual outcomes, limitations, author, live URL if verified and honest AI usage disclosure. Keep AI-assisted work understandable to the developer for the interview.

Use meaningful commits, preserve existing user changes, and never force-push or rewrite history without explicit permission. Do not add a license without the owner's approval. Do not deploy, submit the employer email or publish real data without authorization. State what was implemented, tested, not tested and any deviations at handoff.
