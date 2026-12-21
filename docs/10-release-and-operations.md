# 10 — Release & Operations

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

## Build profiles (`eas.json`)

| Profile | Use | Distribution | Supabase |
|---------|-----|--------------|----------|
| `development` | Dev client with background location, debugging | internal | local / staging |
| `preview` | Testers (TestFlight internal / APK) | internal | staging |
| `production` | Store release | store | production |

## Native configuration (`app.config.ts`)

- `scheme: 'tripwithdoka'` for deep links (`tripwithdoka://join/ABC123`).
- iOS `infoPlist`:
  - `NSLocationWhenInUseUsageDescription`: "We use your location to draw your route and verify check-ins during a trip day you start."
  - `NSLocationAlwaysAndWhenInUseUsageDescription` (v1.1): "Keep recording your route while your phone is locked, only during an active trip day."
  - `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`.
  - `UIBackgroundModes: ['location']` (v1.1).
- Android: `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION` (v1.1), `FOREGROUND_SERVICE_LOCATION` (v1.1); no maps key needed (MapLibre + OpenFreeMap, ADR-0011).
- Plugins: `expo-location`, `expo-image-picker`, `expo-sqlite`, `expo-notifications`, `@sentry/react-native`.

## OTA updates

`expo-updates` with channels `preview` and `production`; runtime version policy `appVersion`. JS-only fixes ship via `eas update`; native changes require a new build.

## Backend deployment (VPS)

- The repo is public, so nothing secret is ever committed: server secrets live only in `/etc/doka/api.env` on the VPS.
- The VPS never clones the repo. It runs the Docker image built from `server/` (multi-stage: compiled JS, production packages, `drizzle/` migrations; runs as the non-root `node` user; `.dockerignore` drops tests, `.env*`, logs). Mobile app code is outside the build context, so it can't end up on the server.
- Release: build the image (locally or GitHub Actions → private GHCR), `docker run … node dist/db/migrate.js`, then restart the API container. Steps in `server/README.md`.
- TLS and the public port come from a reverse proxy (Caddy or nginx); the API listens on `127.0.0.1:4000` and trusts one proxy hop.
- Postgres with PostGIS: managed (Singapore region) or a container with a volume and daily backups; never exposed publicly. Backups (CP16): `server/scripts/backup.sh` nightly from cron, 14 days on the VPS plus an optional copy to a separate S3 bucket; restore steps and the tested restore are in `server/README.md` → Backups. Check a restore every few months.
- Health: `/health` for liveness, `/health/ready` for readiness. SIGTERM drains requests and closes the pool within 10 s.

## Monitoring

- Sentry (`@sentry/react-native`, `src/lib/crash.ts`, since CP16): on only when `EXPO_PUBLIC_SENTRY_DSN` is set (free Developer plan is enough). Crashes and every error a screen's error boundary catches. No PII: `sendDefaultPii` off, no user on events, no screenshots, console breadcrumbs dropped, query strings removed from URLs, invite codes hidden (`/invites/…`). No performance traces yet (`tracesSampleRate: 0`). The Sentry build plugin (source-map upload) is added with the release build in CP17; until then stack traces in release builds are minified.
- API logs (pino JSON, one request id per request, secrets redacted); Postgres slow-query log.
- App-level metric events: `expense_logged`, `check_in_verified`, `check_in_rejected{reason}`, `outbox_failed{type}`.

## Data & privacy

- User can delete: a photo, a day's track, all their location data, their account (cascades; expenses they created are reassigned to a "Former member" guest so group balances stay correct).
- Privacy policy must explain location use (required for store review of background location).
- Storage lifecycle: originals kept; thumbnails regenerated if missing.

## Store checklist

- [ ] Screenshots: plan, budget, split, journey map, check-in success.
- [ ] Background location justification video (Google Play) — v1.1.
- [ ] Privacy nutrition labels: location (app functionality, linked to user), photos, financial info (user-entered, not payment).
- [ ] Demo account for reviewers with seeded active trip.
