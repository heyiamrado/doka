# TripWithDoka — agent instructions

This project is built checkpoint by checkpoint from the docs in `docs/`.

Before writing any code:
1. Read `docs/PROGRESS.md` to find the current checkpoint.
2. Read that checkpoint file in `docs/checkpoints/` and every doc it lists under "Read first".
3. Follow `docs/08-project-structure-and-conventions.md`.

Rules:
- Frontend first, UI/UX only in Phase A (docs/adr/0006, 0007): CP00–CP11 build screens and flows on demo data through hooks → local repositories. No backend, domain engines or device services before CP12.
- Routes live in `src/app/` (routes only). Follow `AGENTS.md` for Expo specifics (`npx expo install`, versioned SDK 58 docs).
- Build only the current checkpoint's tasks; do not start the next one.
- No comments or TODOs in code. Keep code clean and solid: SOLID, KISS, YAGNI.
- Use existing libraries or platform APIs before writing your own; build only what the current checkpoint needs.
- Names are short and obvious: whole words, named by what the thing is (`trip`, `useTrips`, `saveExpense`, `isActive`).
- Mascot: use the animated `<Doka pose />` from `@/ui` (see `docs/07-ui-ux-design-system.md`); `assets/mascot/` is source artwork for icons only.
- Money is integer minor units via `src/domain/money.ts`; never floats.
- Screens never call the API directly: screen → hook → repository. The backend is the Express API in `server/` (ADR-0013); every route validates input with zod and checks trip membership.
- If implementation must differ from the docs, update the doc (or add an ADR in `docs/adr/`) in the same change.
- Every change, however small (a field, a label, a fix), is written into the docs in the same change. Any change to stored data updates `docs/11-frontend-data-model.md` and its change log.
- When done: verify acceptance criteria, run `npm run typecheck && npm run lint && npm test`, update `docs/PROGRESS.md`.

Stack: Expo SDK 58, Expo Router, TypeScript strict, TanStack Query, Zustand, expo-sqlite, Express 5 API in `server/` (Better Auth, Drizzle, Postgres + PostGIS, ADR-0013), MapLibre + OpenFreeMap tiles (ADR-0011), expo-location. Preview on phone with a development build (`npm run android:dev` / `ios:dev` once, then `npm run start:dev`) since ADR-0010; Expo Go still runs the app without share-to-app and text reading.

## Backend rules (`server/`, Express — ADR-0013)

Structure
- Folders: `routes/` (paths + middleware only), `controllers/` (read the validated request, call a service, send the response), `services/` (business rules, DB access, transactions), `middleware/`, `schemas/` (zod), `db/` (Drizzle schema + client).
- Thin handlers: no SQL or business rules in routes or controllers. Services never touch `req` / `res`.
- One central error middleware; Express 5 forwards async errors, so no try/catch just to call `next`.

Validation & security
- Validate body, query and params with zod (`.strict()`, unknown fields rejected) in middleware before the controller; controllers only see parsed data.
- Authentication on every `/api/v1` route except sign-up / sign-in and `/health`. Trip routes run `member(roles)`: non-members get 404, viewers can't write.
- helmet, CORS with explicit origins, rate limiting (stricter on auth), JSON body size limit.
- Passwords hashed with argon2 (through Better Auth); never hand-roll auth or tokens.
- Never log passwords, tokens, cookies, emails or request bodies on auth routes (pino redact).
- Secrets only from the zod-validated server env; never in code, the app bundle or git.
- All SQL through Drizzle (parameterised); multi-row writes in one transaction.

API design
- RESTful resources under `/api/v1` (`/api/v1/trips/:tripId/expenses`).
- One error shape: `{ "error": "Readable message", "code": "snake_case_code" }`; no stack traces or SQL errors in responses. Only `/api/auth/*` (Better Auth's own routes) answer `{ code, message }`.
- Status codes match meaning: 200 / 201 / 204, 400 validation, 401 not signed in, 403 signed in but not allowed (role), 404 not found or not a member, 409 conflict, 422 rule broken (e.g. `too_far`), 429 rate limited, 500 unexpected.
- Money as integer minor units + ISO currency; timestamps ISO 8601 UTC; ids UUID (client-generated for offline writes, writes are idempotent on id).
- Lists are bounded (`limit` with a max) and ordered.

Operations
- `GET /health` (process up) and `GET /health/ready` (database reachable).
- Graceful shutdown on SIGTERM / SIGINT: stop accepting, finish in-flight requests, close the DB pool, exit; force exit after a timeout.
- Structured logs with pino, one request id per request (`x-request-id`, echoed back).

Quality
- Every route has tests (Vitest + Supertest on the test database): success, validation error, not signed in, not a member. A route without an access test is not done.
- `npm run typecheck && npm run lint && npm test` inside `server/` before every push.

