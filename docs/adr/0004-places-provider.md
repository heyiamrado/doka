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
