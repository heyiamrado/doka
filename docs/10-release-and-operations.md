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

## Monitoring

- Sentry: crashes, JS errors, performance traces on screen loads; tag events with `tripId` (no PII).
- Supabase dashboard: slow queries, RLS errors, storage usage.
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
