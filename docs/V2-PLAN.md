# Marketplace V2 — approved scope

The original assessment remains on `main`; V2 is an independently reviewable
enhancement on `feature/marketplace-v2`. Never merge or deploy it without explicit
approval. V2 uses the same npm workspaces, NestJS, Next.js, PostgreSQL and Prisma.

## Scope and milestones

1. **Database foundation:** additive migration, ownership, request lifecycle,
   account/session/favorite/notification data, sample seed, relational tests.
2. **Authentication and authorization:** signup/login/logout/current-user,
   centralized session guard and ownership checks, authentication UI, profile
   display-name update, protect all mutations. Guest browsing stays public.
3. **Marketplace redesign:** visually distinct premium SaaS interface, responsive
   navigation, light/dark theme, detail views, accessible validation and feedback.
4. **Requests and quotes:** create/edit/close owned requests; eligible non-owners
   can submit one quote per open request; owners can compare received quotes.
   Quote details are visible only to their recipient/request owner and sender.
5. **Personal dashboard:** own requests, sent quotes, saved requests,
   received-quote notifications, mark read; real metrics, no mock counts.
6. **Regression and release:** real integration/browser tests, dependency audit,
   migration rehearsal, README, screenshots and interview/demo documentation.

No admin, payments, messaging, real customer data, uploads or external services.
Quote acceptance, password recovery, email verification and real deployment are
not included; these would require separate approval and security review.

## Data model and invariants

- Six domain tables: users, requests, quotes, favorites, sessions, notifications.
- Users: one customer account can act as buyer or provider. Canonical lowercase
  email is unique. Password hashes never cross the API boundary. Disabled demo
  users have no password hash and cannot authenticate.
- Requests: existing Decimal(12,2) money constraint; owner and OPEN/CLOSED status.
  Closed timestamp is required exactly when closed. Legacy rows without owners
  remain readable but cannot be claimed or modified through the V2 API.
- Quotes: existing amount and delivery constraints; optional provider reference
  for legacy rows, unique (request, provider) for new quotes, optional message.
  Provider name is a snapshot from the authenticated profile, never trusted input.
  An owner cannot quote their own request. Reject closed/ownerless requests and
  enforce quote/create-versus-close consistency using a transaction.
- Favorites: composite primary key prevents duplicates; users can only access
  their own favorites. Deleting a request removes its favorite references.
- Sessions: cryptographically random opaque tokens in HTTP-only cookies; persist
  only SHA-256 token hashes, never raw tokens. Time-limited, revocable, scoped to
  a real user. Use database-backed sessions rather than JWT complexity so logout
  and revocation are immediate. Authentication endpoints receive stricter limits,
  generic credential failure messages, secure cookie flags in HTTPS, and a
  centralized CSRF/origin check on unsafe methods.
- Notifications: one per recipient/quote/kind, derived request through quote;
  creation happens in the same transaction as quote creation. Only the intended
  request owner can retrieve or mark it read. No notification messages from
  untrusted clients.

## Migration and test strategy

Additive migrations preserve V1 data. Seed only deterministic fictional rows and
disabled demo profiles, never default login credentials. Assign demo ownership
only to known seed IDs that lack owners; never replace existing ownership.
Use isolated PostgreSQL test databases, clean only test fixtures, and verify
foreign keys, unique constraints, state transitions and the V1 migration path.

Phase 1 is intentionally a schema-only checkpoint: existing V1 API behavior is
not yet secured by V2 authentication. Do not deploy or treat the branch as a
completed marketplace until Phase 2 and subsequent security gates pass.
