# 03 — System Architecture

## High-level view

```mermaid
flowchart LR
  subgraph Device["Expo app (iOS / Android)"]
    UI["Screens (Expo Router)"]
    VM["Feature hooks (view-model)"]
    DOM["Domain (pure TS)"]
    REPO["Repositories"]
    RQ["TanStack Query cache"]
    OB["Outbox (expo-sqlite)"]
    LOC["Location service"]
    MED["Media service"]
    UI --> VM --> DOM
    VM --> RQ --> REPO
    VM --> OB
    OB --> REPO
    LOC --> OB
    MED --> OB
  end

  subgraph API["Express API (server/)"]
    AUTH["Better Auth<br/>email + password"]
    ROUTES["/api/v1 routes<br/>zod + member(roles)"]
    SVC["Services<br/>check-in, points, split"]
    RT["Socket.IO<br/>room per trip"]
    PROXY["Places + FX proxy"]
  end
  PG[("Postgres + PostGIS")]
  ST[("S3 bucket<br/>photos, receipts")]

  REPO --> AUTH
  REPO --> ROUTES
  ROUTES --> SVC --> PG
  AUTH --> PG
  REPO -- presigned URL --> ST
  RT --> RQ
  PROXY --> PLACES["Places API"]
  PROXY --> FX["FX rates API"]
```

## Tech stack

| Concern | Choice | Why | Expo Go? |
|---------|--------|-----|:-:|
| Framework | Expo SDK 58, React Native 0.88, TypeScript strict | Same as crm-plus-mobile | ✅ |
| Navigation | Expo Router (file-based), native tabs + stacks | Deep links for invites for free | ✅ |
| Server state | `@tanstack/react-query` + persister | Caching, retries, optimistic updates | ✅ |
| Client state | `zustand` | Small stores: active session, draft forms, UI | ✅ |
| Local DB / outbox | `expo-sqlite` | Durable offline queue + cached reads | ✅ |
| Secure storage | `expo-secure-store` | Auth tokens | ✅ |
| Backend | Express 5 API in `server/` (Better Auth, Drizzle, Socket.IO, S3 presigned uploads) on Postgres + PostGIS | Owner's choice: full control, no vendor lock-in — see ADR-0013 (supersedes ADR-0001) | — |
| Maps | `@maplibre/maplibre-react-native` + OpenFreeMap tiles | Free, no key or card, same on iOS and Android — see ADR-0011 (replaces ADR-0003) | ❌ dev build |
| Location | `expo-location` (foreground) ; `expo-task-manager` (background, v1.1) | | ✅ / ❌ |
| Camera & library | `expo-image-picker` (with `exif: true`), `expo-image-manipulator` | Capture + compress, EXIF GPS | ✅ |
| Images | `expo-image` | Caching, blurhash placeholders | ✅ |
| Lists | `@shopify/flash-list` | Performance | ✅ |
| Forms | `react-hook-form` + `zod` | Typed validation shared with domain | ✅ |
| Animation | `react-native-reanimated`, `react-native-gesture-handler` | Drag reorder, sheets, replay | ✅ |
| Notifications | `expo-notifications` (local) + `expo-task-manager` geofencing | Budget alerts, nearby stop alerts (ADR-0015) | ✅ (local) |
| Haptics | `expo-haptics` | Check-in success | ✅ |
| Places | Google Places API (New) through Edge Function — see ADR-0004 | Rich POI data, key stays server-side | — |
| FX rates | Frankfurter (ECB) through Edge Function, cached daily in `fx_rates` | Free, no key | — |
| Testing | Jest + `jest-expo`, React Native Testing Library, Maestro (E2E) | | — |
| Errors | Sentry (`@sentry/react-native`) | Crash + performance | ✅ |

## Layered architecture (inside the app)

```
src/app/             ← Presentation: Expo Router routes only (thin)
src/features/*/ui    ← Feature components
src/features/*/hooks ← View-model hooks: compose queries, mutations, domain
src/features/*/domain← Pure TS: entities, value objects, strategies, rules (no React, no I/O)
src/features/*/data  ← Repositories: API + SQLite access, DTO ↔ entity mappers
src/lib/*            ← Cross-cutting infrastructure: api client, auth client, outbox, location, media, query client
src/ui/*             ← Design system: tokens + primitives
```

Dependency rule: **arrows only point inward**.
`ui → hooks → domain` and `hooks → data → lib`. `domain` imports nothing from React, the API client, or Expo.

## Offline-first strategy

1. **Reads**: TanStack Query cache persisted to SQLite; screens render cached data instantly, revalidate when online.
2. **Writes** for offline-critical entities (expense, check-in, photo, track points, settlement):
   - Generate the id client-side (`newId` from `src/lib/ids.ts`).
   - Apply optimistic update to the query cache.
   - Append a command to the **outbox** table in SQLite.
   - Outbox processor drains FIFO per trip when online (NetInfo + app foreground), with exponential backoff.
   - Server writes are **idempotent upserts** keyed by client id.
3. **Other writes** (trip edits, itinerary) are online-only with optimistic update + rollback; show an "offline" banner.
4. **Conflicts**: last-write-wins on `updated_at` for editable rows; append-only tables (points, track points) never conflict.

See doc 06 for the outbox schema and processing algorithm.

## Location architecture

```
LocationService (singleton)
  ├─ requestPermissions()          foreground first; background later (v1.1)
  ├─ startSession(sessionId)       watchPositionAsync(Balanced, distanceInterval 10, timeInterval 5000)
  ├─ filter(point)                 accuracy ≤ 50 m, drop jumps > 200 km/h, drop mocked
  ├─ buffer → outbox               flush every 20 points or 60 s
  └─ emits → sessionStore          live polyline for the map
```

- v1 (Expo Go): tracking runs only while the app is foregrounded. Show a persistent in-app banner "Recording route".
- v1.1 (dev build): `Location.startLocationUpdatesAsync` with `expo-task-manager`, Android foreground service notification, iOS `UIBackgroundModes: location`. Same filter + outbox pipeline.

## Media architecture

1. Capture/pick via `expo-image-picker` with `exif: true`.
2. Resolve location: EXIF GPS → else last known location → else ask user to place pin.
3. Compress with `expo-image-manipulator` (max 2048 px long edge, JPEG 0.8) and generate a 64 px thumbnail.
4. Save to app document directory; insert `Photo` row optimistically; enqueue `photo.upload` command.
5. Outbox uploads to Storage `trips/<tripId>/photos/<photoId>.jpg`, then upserts the row.

## Security

- Sign-in by Better Auth (email + password, hashed, sessions in Postgres, rate limited); the app keeps the session token in SecureStore.
- Every `/api/v1/trips/:tripId/…` route runs `member(roles)`: the caller must be a member (else **404**, so trip ids don't leak) and have `editor` / `owner` where it writes (doc 05 access table). Each route has an access test.
- Every input is parsed by zod; unknown fields are rejected. All SQL goes through Drizzle (parameterised). Errors use one shape `{ error, code }` with matching status codes (full list: `CLAUDE.md` → Backend rules).
- Check-in validation and points awarding happen **only** in the API's check-in service inside one transaction; there is no route that writes points directly.
- Files: private bucket, presigned URLs valid for minutes, path `trips/<tripId>/…` checked against membership.
- helmet, CORS allow-list, rate limits, body size limits; logs redact tokens, passwords and emails.
- Secrets (DB URL, auth secret, Places / FX keys) live only in the server environment, never in the app bundle. The app only knows the API URL.

## Environments

| Env | Backend | App variant |
|-----|---------|-------------|
| local | `docker compose up` in `server/` (Postgres + PostGIS, MinIO) and `npm run dev` | dev build, `.env.local` |
| staging | API container + managed Postgres (Singapore region) | EAS `preview` profile |
| production | same, separate database and bucket | EAS `production` profile |

App config: `EXPO_PUBLIC_API_URL` only. Server config: `server/.env` (see `server/.env.example`), validated with zod at start.
