# ADR-0013: Express API instead of Supabase

Date: 2026-12-17
Status: Accepted. Supersedes [ADR-0001](./0001-supabase-backend.md). Changes CP12–CP17, docs 03, 05, 06, 08, 09, 10.

## Context
Phase A is done on demo data behind repositories. Before Phase B the owner chose Express over Supabase for flexibility and control over scaling, and asked for a backend that is fast to build, secure and without bugs. Express gives none of auth, storage, realtime or row-level security for free, so those must come from proven libraries, not hand-written code.

## Decision
A Node + TypeScript API in `server/` (its own `package.json`, not part of the Expo bundle).

| Need | Choice |
|---|---|
| HTTP | Express 5, JSON only, versioned under `/api/v1` |
| Database | Postgres 17 + PostGIS (Docker Compose locally), managed Postgres with PostGIS in production |
| Queries & migrations | Drizzle ORM + drizzle-kit; SQL migrations in `server/drizzle/` are the schema's source of truth |
| Sign-in | Better Auth: email + password hashed with argon2, sessions stored in Postgres, Drizzle adapter, `@better-auth/expo` on the app (session in SecureStore). No hand-written password or token code |
| Input | zod schema on every body, query and param; unknown fields rejected |
| Authorization | one `member(roles)` middleware loads the caller's trip membership; non-members get 404 (no trip existence leak); every route is covered by an access test |
| Trusted rules | points, check-in distance / mock / duplicate checks, expense share sums run in the API inside one DB transaction (ADR-0005 still holds) |
| Hardening | helmet, CORS allow-list, express-rate-limit (stricter on auth), body size limits, pino logs with request ids and secrets redacted, one error shape `{ error, code }`, graceful shutdown on SIGTERM |
| Layout | `routes/` → `controllers/` → `services/`, plus `middleware/`, `schemas/`, `db/`; rules in `CLAUDE.md` → Backend rules |
| Realtime (CP13) | Socket.IO, one room per trip, joined only after a membership check |
| Files (CP15) | private S3-compatible bucket (MinIO locally), short-lived presigned URLs, paths `trips/<tripId>/…` checked by membership |
| Tests | Vitest + Supertest against a real Postgres test database; domain rules unit-tested |

The app keeps screen → hook → repository. Each feature gains an `api` repository next to the `local` one and is switched in `src/lib/repositories.ts` checkpoint by checkpoint.

## Consequences
- More code than Supabase: auth wiring, access checks, realtime and uploads are ours to wire and test.
- Every route needs an authorization test; a missing check is a data leak, so the access tests are part of the Definition of Done.
- No vendor lock-in; any host that runs a container and Postgres works.
- Local development needs Docker (already installed).

## Alternatives considered
- **Supabase** (ADR-0001): faster start and row-level security, but less control; rejected by the owner.
- **NestJS / Fastify**: fine, but Express was the owner's choice and has the widest middleware ecosystem.
- **Hand-written JWT auth**: rejected, too easy to get wrong; Better Auth covers sessions, hashing, rate limits and Expo.
