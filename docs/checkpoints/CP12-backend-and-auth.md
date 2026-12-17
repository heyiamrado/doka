# CP12 — Express API Foundation & Real Auth

**Phase B — backend.** Swap local repositories for API ones, feature by feature. Screens and hooks must not change; if they need to, the repository interface was wrong — fix the interface.

**Goal:** the Express API running locally on Postgres + PostGIS; real email + password sign-up / sign-in on the phone.

## Read first
- [ADR-0013 Express API](../adr/0013-express-backend.md), [ADR-0006](../adr/0006-frontend-first-local-repositories.md)
- [03 System architecture → Security, Environments](../03-system-architecture.md)
- [05 Database schema → Conventions, profiles](../05-database-schema.md)
- [08 Project structure → server/](../08-project-structure-and-conventions.md)

## Tasks
1. `server/` package: TypeScript strict, Express 5, zod env, helmet, CORS allow-list, rate limit, pino, error handler, `GET /health`.
2. `server/compose.yaml`: Postgres 17 + PostGIS for dev and a separate test database.
3. Drizzle schema + first migration: `postgis` extension, Better Auth tables, `profiles` (display name, home currency).
4. Better Auth: email + password (min 8 chars), sessions in Postgres, Expo plugin; a profile row is created on sign-up.
5. `GET /api/v1/me`, `PATCH /api/v1/me` (name, home currency) behind auth.
6. App: `src/lib/api` client with `@better-auth/expo` (session in SecureStore); `ApiAuthRepository`, `ApiProfileRepository`; switch them on in `src/lib/repositories.ts`; `EXPO_PUBLIC_API_URL`.
7. Phone reaches the local API through `adb reverse tcp:4000 tcp:4000` (USB) or the PC's LAN IP; documented in `README.md`.
8. Tests (Vitest + Supertest on the test database): sign-up, sign-in, wrong password, rate limit, `/api/v1/me` needs a session, a user can't read or change another user's profile.

## Status (2026-12-17)
- Done: tasks 1–5 and 8 (server package, Docker Postgres + PostGIS, migrations, Better Auth with argon2, `/api/v1/me`, 19 API tests), Dockerfile for the VPS. Profiles are the `users` table (no separate `profiles`). API port is **4000** (3000 is used by another local project).
- Next: task 6 (app `api` repositories with `@better-auth/expo`) and task 7 (phone access).

## Acceptance criteria
- [ ] Real sign-up creates a user and a profile row; the session survives an app restart; sign-out clears it.
- [ ] Wrong password and unknown email get the same error; repeated attempts are rate limited.
- [ ] Other features still run on local repositories without errors.
- [ ] `npm test` passes in `server/` and in the app.
