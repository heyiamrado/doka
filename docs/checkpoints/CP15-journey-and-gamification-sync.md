# CP15 — Journey, Photos & Check-ins on Supabase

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

## Acceptance criteria
- [ ] Airplane mode mid-walk → points and photos upload on reconnect, no duplicates.
- [ ] Mock location on Android → `mocked_location`.
- [ ] Leaderboard updates on another device within 2 s.
- [ ] CP08–CP11 acceptance criteria still pass.
