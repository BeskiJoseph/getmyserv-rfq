# GetMyServ RFQ

A small Request for Quotation (RFQ) assessment application built with Next.js, TypeScript, NestJS and a planned PostgreSQL/Prisma data layer.

## Development status

Phase 0: workspace foundation. The request form, list, quote counts, database migrations, and assessment tests are not yet implemented. See [AGENTS.md](AGENTS.md) for the locked scope and engineering rules.

## Local development

Requirements: Node.js 22 or later, npm, and Docker Compose (for the upcoming database integration).

```bash
npm ci
cp .env.example .env
npm run dev
```

- Web: http://localhost:3000
- API process health: http://localhost:4000/api/v1/health (not a database readiness check yet)

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

The local PostgreSQL service can be started separately with `docker compose up -d postgres` after creating `.env`.

This is a sample-data assessment, not a public production marketplace. AI assistance was used for planning and scaffolding; implementation and verification will be documented as the project progresses.
