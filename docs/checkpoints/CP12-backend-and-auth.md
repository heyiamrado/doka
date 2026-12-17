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
- Done (app): `src/lib/api` (Better Auth Expo client, session cookie in SecureStore under `tripwithdoka`, `request()` sends it to `/api/v1`, errors mapped to `AppError`), `apiAuth` + `apiProfiles`, picked in `src/lib/repositories.ts` when `EXPO_PUBLIC_API_URL` is set (unset = offline demo sign-in, used by tests). Passwords need 8+ characters everywhere. `apiProfiles` also writes the signed-in profile into the local DB so screens still on local data (trips, members) can show the name until CP13.
- Phone: `adb reverse tcp:4000 tcp:4000`, `.env.local` → `EXPO_PUBLIC_API_URL=http://localhost:4000`, restart Metro after changing env. `expo-network` (Better Auth's online check) needs a dev-build rebuild; until then it logs a missing native module and assumes online.
- Done (profile setup): after sign-up the app opens **Make it yours** until the user has a username. Server: `GET /api/v1/usernames/:username` (`{ available, reason? }`), `PATCH /api/v1/me` accepts `username` (409 `username_taken`), `POST /api/v1/me/avatar` (multipart `avatar`, max 8 MB, images only; re-encoded with sharp to a 512 px WebP so EXIF / GPS is dropped; spoofed files → 415) and `DELETE /api/v1/me/avatar`. Files live in a private S3 bucket (SeaweedFS in `compose.yaml` on port 9100 for dev; any S3 in production) and are served as 1 h signed links. 37 API tests.
- Uploads from the phone send an `expo-file-system` `File`: Expo's `fetch` doesn't accept React Native's `{ uri, name, type }` form-data object. Phone also needs `adb reverse tcp:9100 tcp:9100` so signed photo links load.
- Done 2026-12-17: on-device acceptance passed on the owner's Android phone (sign up, Make it yours with photo, restart still signed in, sign out, sign in).
- Was left: on-device acceptance (sign up, restart, still signed in, sign out).

## Acceptance criteria
- [x] Real sign-up creates a user and a profile row; the session survives an app restart; sign-out clears it.
- [x] Wrong password and unknown email get the same error; repeated attempts are rate limited.
- [x] Other features still run on local repositories without errors.
- [x] `npm test` passes in `server/` and in the app.
