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

  subgraph Supabase
    AUTH["Auth"]
    PG[("Postgres + PostGIS<br/>RLS")]
    RPC["RPC functions<br/>(check_in, balances)"]
    ST[("Storage<br/>photos, receipts")]
    RT["Realtime"]
    EF["Edge Functions<br/>places proxy, fx rates"]
  end

  REPO --> AUTH
  REPO --> PG
  REPO --> RPC
  REPO --> ST
  RT --> RQ
  EF --> PLACES["Places API"]
  EF --> FX["FX rates API"]
  REPO --> EF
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
| Backend | Supabase (Postgres + PostGIS, Auth, Storage, Realtime, Edge Functions) | Managed, SQL, geo queries, RLS for groups — see ADR-0001 | — |
| Maps | `@maplibre/maplibre-react-native` + OpenFreeMap tiles | Free, no key or card, same on iOS and Android — see ADR-0011 (replaces ADR-0003) | ❌ dev build |
| Location | `expo-location` (foreground) ; `expo-task-manager` (background, v1.1) | | ✅ / ❌ |
| Camera & library | `expo-image-picker` (with `exif: true`), `expo-image-manipulator` | Capture + compress, EXIF GPS | ✅ |
| Images | `expo-image` | Caching, blurhash placeholders | ✅ |
| Lists | `@shopify/flash-list` | Performance | ✅ |
| Forms | `react-hook-form` + `zod` | Typed validation shared with domain | ✅ |
| Animation | `react-native-reanimated`, `react-native-gesture-handler` | Drag reorder, sheets, replay | ✅ |
| Notifications | `expo-notifications` (local) | Budget alerts | ✅ (local) |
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
src/features/*/data  ← Repositories: Supabase + SQLite access, DTO ↔ entity mappers
src/lib/*            ← Cross-cutting infrastructure: supabase client, outbox, location, media, query client
src/ui/*             ← Design system: tokens + primitives
```

Dependency rule: **arrows only point inward**.
`ui → hooks → domain` and `hooks → data → lib`. `domain` imports nothing from React, Supabase, or Expo.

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

- Supabase RLS: a row is visible if `is_trip_member(trip_id)`; writes need `editor` or `owner` role where relevant (doc 05).
- Storage policies mirror RLS using the first path segment (`trips/<tripId>/…`).
- Check-in validation and points awarding happen **only** in a `security definer` RPC; clients cannot insert into `points_ledger`.
- API keys for Places live in Edge Function secrets, never in the app bundle.
- Supabase anon key is public by design; safety comes from RLS.

## Environments

| Env | Supabase project | App variant |
|-----|------------------|-------------|
| local | `supabase start` (Docker) | Expo Go, `.env.local` |
| staging | `trip-with-doka-staging` | EAS `preview` profile |
| production | `trip-with-doka-prod` | EAS `production` profile |

Config via `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` and `app.config.ts`.
