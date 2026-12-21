# CP17 — Development Build, Background Location & Release

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

**Goal:** leave Expo Go: dev build with background route recording, then preview and store builds.

## Read first
- [10 Release & operations](../10-release-and-operations.md) (all)
- [features/journey-map.md](../features/journey-map.md) → recording pipeline (dev build notes)
- [03 System architecture → Location architecture](../03-system-architecture.md)

## Tasks
1. `eas init`, `eas.json` profiles; `expo-dev-client`; first `development` build for Android (and iOS if Apple account available).
2. Add `expo-task-manager`; background strategy in `LocationService` (`startLocationUpdatesAsync`, Android foreground service notification, iOS background mode, `showsBackgroundLocationIndicator`).
3. Background task runs the same filter, writes to SQLite `track_buffer`; foreground app drains buffer into outbox.
4. Background permission flow (ask only after the user has used foreground tracking; explain why). The "Allow all the time" request, its explanation and `isAndroidBackgroundLocationEnabled` already exist since 2026-12-21 for nearby stop alerts (ADR-0015); reuse them.
5. ~~Google Maps API key for Android builds~~ — not needed since ADR-0011 (MapLibre + OpenFreeMap).
6. `expo-updates` channels; `preview` build to testers; staging Supabase project + migrations deploy (`supabase db push`).
7. Store assets, privacy policy, demo account; `production` build and submission.

## Acceptance criteria
- [ ] Phone locked for 30 min walking → full route recorded.
- [ ] Stopping the session stops the background task and removes the notification.
- [ ] Preview build installed by a tester; OTA update received.
- [ ] Store submission accepted (or review feedback logged in PROGRESS.md).
