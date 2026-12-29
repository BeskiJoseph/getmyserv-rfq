# GetMyServ RFQ

A small Request for Quotation (RFQ) assessment application built with Next.js, TypeScript, NestJS PostgreSQL and Prisma.

## Development status

Phase 1: workspace foundation and PostgreSQL/Prisma data layer. The request form, listing API, displayed quote counts, and assessment tests are not yet implemented. See [AGENTS.md](AGENTS.md) for the locked scope and engineering rules.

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

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

The database contains two domain tables, requests and quotes, linked by a foreign key. Seed data is fictional and repeatable; the seed does not delete user-created rows.

This is a sample-data assessment, not a public production marketplace. AI assistance was used for planning and scaffolding; implementation and verification will be documented as the project progresses.
