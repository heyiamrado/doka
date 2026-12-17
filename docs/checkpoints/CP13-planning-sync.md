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

## Acceptance criteria
- [ ] Second account joins via link and sees the itinerary update within 2 s.
- [ ] Places API key absent from the app bundle.
- [ ] CP03/CP04 acceptance criteria still pass on the server implementation.
