# CP15 — Journey, Photos & Check-ins on Supabase

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

> **Update 2026-12-17:** badges and levels were removed (ADR-0012). Ignore the badge and level parts below; points stay.

**Goal:** routes, photos and check-ins sync; server becomes the authority for points.

## Read first
- [05 Database schema → Journey, Gamification, Storage buckets](../05-database-schema.md)
- [features/check-ins-and-points.md](../features/check-ins-and-points.md) → anti-cheat
- [ADR-0005 Server-authoritative points](../adr/0005-server-authoritative-points.md)

## Tasks
1. Migrations `0005_journey`, `0006_photos`, `0007_gamification`, `0008_badges`: tables, `rebuild_legs`, `check_in` RPC, `trip_leaderboard`, badge evaluation, RLS, `photos` bucket.
2. Supabase repositories for journey, photos, check-ins; outbox handlers `session.start`, `session.end`, `track.append`, `photo.upload`, `checkin.create`.
3. Local check-in result becomes a *preview* (pending); server result replaces it.
4. pgTAP runs `points-cases.json`; clients cannot insert into `points_ledger`.
5. Realtime for check-ins and expenses (leaderboard live on other devices).
6. "Share my route with group" enforced by RLS.

## Picked up from Phase A ([ADR-0007](../adr/0007-ui-first-phase-a.md))
- `expo-location` tracking, filter / simplify / distance / leg building with tests. Foreground position (`useGps`, permission) already exists from Phase A ([ADR-0008](../adr/0008-foreground-gps-in-phase-a.md)); build route recording on top of it.
- Photo EXIF, compression, storage and upload.
- Check-in guard, points rules and fixtures, badges, leaderboard and level.

## Acceptance criteria
- [ ] Airplane mode mid-walk → points and photos upload on reconnect, no duplicates.
- [ ] Mock location on Android → `mocked_location`.
- [ ] Leaderboard updates on another device within 2 s.
- [ ] CP08–CP11 acceptance criteria still pass.
