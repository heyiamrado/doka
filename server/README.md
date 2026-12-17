# Doka API

Express 5 + Better Auth + Drizzle on Postgres / PostGIS (ADR-0013). Rules: root `CLAUDE.md` → Backend rules.

## Run locally

```sh
cd server
npm install
cp .env.example .env            # then set AUTH_SECRET: openssl rand -base64 32
npm run db:up                   # Postgres + PostGIS in Docker (doka and doka_test databases)
npm run db:migrate
npm run dev                     # http://localhost:4000
```

Phone over USB: `adb reverse tcp:4000 tcp:4000`, app `.env.local`: `EXPO_PUBLIC_API_URL=http://localhost:4000`.

## Checks

```sh
npm run typecheck && npm run lint && npm test
```

Tests run against the `doka_test` database (migrated and emptied before each run).

## Endpoints

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/health` | — | process up |
| GET | `/health/ready` | — | database reachable, else 503 |
| POST | `/api/auth/sign-up/email` | — | `{ name, email, password }` (8–128 chars); sets the session cookie |
| POST | `/api/auth/sign-in/email` | — | `{ email, password }`; same 401 for wrong password and unknown email |
| POST | `/api/auth/sign-out` | session | |
| GET | `/api/v1/me` | session | `{ id, name, email, homeCurrency }` |
| PATCH | `/api/v1/me` | session | `{ name?, homeCurrency? }`, unknown fields → 400 |

`/api/auth/*` is Better Auth's; its errors use Better Auth's shape `{ code, message }`. Everything under `/api/v1` uses `{ error, code }`.

Sign-in and sign-up are limited to 10 attempts per IP per 15 minutes; all of `/api` to 300 requests per minute.

## Schema changes

Edit `src/db/schema.ts`, then `npm run db:generate` and commit the new SQL in `drizzle/`. Never edit a migration that has run anywhere.

## Deploy (VPS)

The VPS runs only the Docker image built from this folder: compiled JS, production packages and migrations, as the `node` user. No source, no `.env`, no app code.

```sh
docker build -t doka-api .
docker run --env-file /etc/doka/api.env doka-api node dist/db/migrate.js
docker run -d --restart unless-stopped --env-file /etc/doka/api.env -p 127.0.0.1:4000:4000 doka-api
```

Put a TLS reverse proxy (Caddy or nginx) in front; the API trusts one proxy hop for client IPs. `api.env` holds `NODE_ENV=production`, `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `CORS_ORIGINS` and lives only on the VPS.
