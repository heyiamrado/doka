# CP13 — Trips, Members, Itinerary & Places on Supabase

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

**Goal:** planning data lives on the server; invites work across devices; real place search.

## Read first
- [05 Database schema → trips, trip_members, days, stops, places, budget_categories, RLS](../05-database-schema.md)
- [06 Data flow → places Edge Functions, join_trip](../06-data-flow-and-api.md)
- [ADR-0004 Places](../adr/0004-places-provider.md)

## Tasks
1. Migrations `0002_trips`, `0003_itinerary`: tables, `is_trip_member`, `trip_role`, RLS, trigger on trip insert (owner + days + categories), `join_trip(code)` RPC.
2. `SupabaseTripRepository`, `SupabaseItineraryRepository`, `SupabaseBudgetRepository`.
3. Edge Functions `places-search`, `places-details`, `places-nearby` (Google Places API New, key in secrets); `EdgePlacesProvider`.
4. Deep link `join/[code]` with signed-out continuation.
5. Realtime: `useTripRealtime` invalidating stops and members.
6. pgTAP: non-member can't read; viewer can't write; join by code works.

## Picked up from Phase A ([ADR-0007](../adr/0007-ui-first-phase-a.md))
- Trip status state machine, `DateRange`, `createTrip` rules (days, categories, owner) with tests.
- Fractional `position` for stops; real `PlacesProvider` (ADR-0004).

## Status (2026-12-17)
- Step 1 done: **trips and members on the API**. Tables `trips`, `trip_members`, `days` (migration `0004_trips`). Routes: `GET/POST /api/v1/trips`, `GET/PATCH/DELETE /api/v1/trips/:tripId`, `GET/POST /api/v1/trips/:tripId/members`, `PATCH/DELETE /api/v1/trips/:tripId/members/:memberId`, `GET /api/v1/invites/:code`, `POST /api/v1/invites/:code/join`. Access: `member(roles)` — any member reads; owner + editor edit the trip and add guests; only the owner deletes the trip, changes roles and removes members; the owner can't be changed or removed; joining by code makes you an editor; invite lookups limited to 30 per 10 minutes per address. 36 new API tests (55 total).
- Delete is permanent and cascades (owner's choice); the app confirms with a clear “for everyone, can’t be undone” alert. Invite codes come from a never-emptied `invite_codes` ledger, so a code is never reissued. Member lists include each traveler's profile photo. 58 API tests.
- Invite codes can't practically be guessed: 10 characters (≈ 10¹⁵), 10 wrong codes per hour per account plus a per-address limit, and the owner can replace a leaked code. 59 API tests.
- App: `apiTrips` behind `hasApi()`; it copies loaded trips and members into the local DB so the plan, money and journey screens (still local) keep working until steps 2+.
- Step 2 done: **itinerary on the API**. Table `stops` (migration `0008_stops`); routes for days, stops, reorder and undo (see server README). Viewers read only. App `apiItinerary` behind `hasApi()`; check-ins mark planned stops arrived on the server and **Add to plan** saves there.
- Step 3 done: **live updates**. Socket.IO on `/live`, cookie session checked on connect, `watch` checks membership; every successful trip, member and itinerary write announces `{ tripId, topic }` to the trip room; joins announce `members`. App `useTripLive` in the trip layout refetches the matching queries. Tested: another member's stop reaches a watcher in under 2 s; strangers get `false` and no events; no cookie → `unauthenticated`. 72 API tests, 131 app tests.
- Invites are also easier to share: QR code on the invite card, **Scan QR code** on Join (expo-camera, needs the new dev build).
- Step 4 done: **real place search with Google Places** (owner choice, kept to the free amount). Server proxy routes, `places` cache (migration `0009_places`), daily caps; the key lives only in `server/.env`. App: the add-stop picker searches Google under the trip's own places. 80 API tests. Needs the owner's key in `server/.env` to work for real (setup steps in server README).
- Search starts on **TomTom** (free, no card) because Google billing for the owner wasn't active yet; Google stays ready behind `PLACES_PROVIDER=google`, and TomTom places keep working after a switch. 84 API tests.
- Left for CP13: acceptance check on two phones; budget categories on the API.

## Acceptance criteria
- [ ] Second account joins via link and sees the itinerary update within 2 s.
- [x] Places API key absent from the app bundle (only `server/.env`; the app calls `/api/v1/places`).
- [ ] CP03/CP04 acceptance criteria still pass on the server implementation.
