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
- TomTom checked for real (2026-12-17): finds the Royal Palace and Kampot, but not Kep Crab Market; small local places are missing, which step 5 answers.
- Left for CP13: acceptance check on two phones; budget categories on the API.
- 2026-12-20: **budget categories on the API** (`GET/PUT /api/v1/trips/:tripId/budget`, migration `0015`, live topic `budget`, app `apiMoney` for budgets; expenses stay local until CP14). Two-account join + live update covered by an API test. 129 API tests, 172 app tests. CP13 is done; only the optional two-phone look remains.

## Step 5 (done 2026-12-17, owner request): traveller-added places + pick on map
Built after the TomTom check. Done as planned, except: going public on a check-in waits for check-ins on the API (CP14); today it's 2 trips using the place. The place's trip link isn't stored separately: visibility comes from the stops that use it. 93 API tests, 139 app tests.
- Database (migration `0010`): `places` gains `created_by`, `status` (`private` / `public` / `hidden`), `created_at`; traveller places use ids `doka:<uuid>` and are kept for good (our own data, no 30-day refresh). New `place_reports` (place, reporter, reason, date; one per person per place). `pg_trgm` for fuzzy names; GiST index on `places.location`.
- API: `POST /api/v1/places` (name, category, lat/lng, trip id; private, linked to that trip); `GET /api/v1/places/similar?name=&lat=&lng=` (similar name within ~100 m); search lists Doka places near the trip first, then the provider's, without duplicates; `POST /api/v1/places/:placeId/report`.
- Visibility: a private place shows only to its creator and members of trips that use it. It turns public after a check-in there or use by 2 travellers in different trips. 3 reports from different accounts hide it. A few new places per account per day. Tests for every route.
- App: picker row "＋ Add “name” as a new place" once you've typed; new screen with a map and draggable pin (starts at your spot or the trip area), name and category; before saving, "Is it *X*?" with **Use that one** / **No, it's different**; saved place opens in the stop form; Doka places marked "added by travellers"; **Report** on the place screen (wrong spot, closed, not real, duplicate).
- Docs: 05, 06, 07, 11 + change log, ADR-0004, this file, PROGRESS, server README.

## Step 6 (done 2026-12-20): our own places from OpenStreetMap
Design in [ADR-0014](../adr/0014-own-places-from-openstreetmap.md), with what was built under “As built”.
1. **Import script** (`server/src/osm/`): download the Cambodia extract, keep named traveller places (tag list in ADR-0014), map tags to category and details, upsert `osm:` places in batches inside a transaction, stamp `seen_at`; remove or hide what OSM dropped. Migration: `places.seen_at`. Tests with a tiny fixture `.osm.pbf`: tag → category, details mapping, re-run is idempotent, dropped place used by a stop is hidden not deleted.
2. **Search order**: `search` and `nearby` read Doka + OSM places from our table first; TomTom only below 3 matches. Results say where they came from (“OpenStreetMap”, “Added by travellers”, “TomTom”). Tests: no provider call when our data has enough; provider call when it doesn't.
3. **Provider copies**: TomTom rows only for picked stops, hidden from others' Explore and around-the-pin, deleted 30 days after their last stop is gone (daily clean-up). Tests.
4. **Credits**: attribution on the pick, preview and spot maps; Profile → About “Map data © OpenStreetMap contributors”.
5. **VPS**: weekly host cron for the import; server README steps.
6. Docs: 05, 06, 07, 11 + change log, server README, PROGRESS.

## Acceptance criteria
- [x] Second account joins via link and sees the itinerary update within 2 s (API test in `server/test/live.test.ts`: a new account opens the invite, joins, watches, and gets the owner's new stop in under 2 s; on two real phones still worth a look).
- [x] Places API key absent from the app bundle (only `server/.env`; the app calls `/api/v1/places`).
- [x] CP03/CP04 acceptance criteria still pass on the server implementation (create → list → open, edit, delete, add / reorder / move / undo stops are API-tested in `trips.test.ts` and `stops.test.ts`; on-phone looks stay in CP03/CP04).
