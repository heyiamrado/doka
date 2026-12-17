# ADR-0004 — Google Places via Edge Function behind an adapter

- Status: Accepted
- Date: 2026-12-14

## Context
Stops and check-ins need real places: search, details, nearby, coordinates and category. API keys must not ship in the app bundle; costs should be controllable.

## Decision
Use Google Places API (New) called only from Supabase Edge Functions (`places-search`, `places-details`, `places-nearby`). The app talks to a `PlacesProvider` interface. Fetched places are cached in our `places` table (unique on provider + provider_id) and referenced by id.

## Consequences
- Key and quota protected server-side; per-user rate limiting possible.
- Use field masks to keep requests in cheaper SKUs; cache details.
- Provider swap (Mapbox Search, Foursquare, OpenStreetMap/Nominatim + Overpass) only needs a new adapter and Edge Function.

## Alternatives considered
- **Mapbox Search**: good, cheaper at scale, POI coverage weaker in some regions.
- **OpenStreetMap (Nominatim/Overpass)**: free, but usage policy forbids heavy app traffic on public instances.
- **Calling Google directly from the app**: exposes key.

## Update 2026-12-17 (CP13 step 4)
Implemented on the Express API (ADR-0013) instead of Edge Functions: `GET /api/v1/places/search` (Autocomplete), `GET /api/v1/places/:placeId` (Place Details), `GET /api/v1/trips/:tripId/places`. Owner decision: Google Places, kept inside the free monthly amount. Controls: one session token per search (suggestions end in one Details call), field masks, a 30-day cache in `places` (the longest Google's terms allow for place data), daily caps in `places_usage` (300 searches, 150 details by default), per-account rate limit, and Google Cloud quotas + a $1 budget alert (server README). Nearby search is not built yet; check-ins use the trip's places.

## Update 2026-12-17 — TomTom first
Google's billing for the owner needed a $30 prepayment and then kept answering 403 while the account activated, so search starts on **TomTom Search API** (free plan, no card, ~2,500 requests a day; refuses instead of charging). Each provider is an adapter behind `Provider { search, details }` in `server/src/services/places/`. `PLACES_PROVIDER` picks the search provider; ids carry their origin (`tomtom:<id>`, Google ids bare), so planned places keep resolving and refreshing after a switch. Same cache, caps and app contract for both.

CP13 step 5 (done): travellers add missing places (`doka:<uuid>`), stored as our own data and searched before the provider; pick on map uses the provider's nearby search (150 m) plus our places.
