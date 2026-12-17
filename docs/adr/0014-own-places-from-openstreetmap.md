# ADR-0014 — Our own place data, built on OpenStreetMap

- Status: Proposed (owner request, 2026-12-17), waiting for owner review
- Date: 2026-12-17

## Context
The owner wants DokaTrip to grow its own map, the way Grab built GrabMaps. Today:
- Map tiles already come from OpenStreetMap (OpenFreeMap, OpenMapTiles schema) drawn with MapLibre (ADR-0011).
- Place search comes from TomTom (CP13 step 4) and every picked TomTom place is copied into our `places` table and kept. As far as we know, TomTom's terms allow short caching, not building our own permanent database from its results. The owner should read TomTom's current terms; this is not legal advice.
- Travellers already add, paste and share missing places into our own table (`doka:` ids, CP13 step 5).

### How Grab did it (from what Grab has said publicly)
- **Base layer from OpenStreetMap**: roads, buildings and many places come from OSM, which they can store and build on under its open licence (ODbL).
- **Their own collection on top**: drivers and merchants add and fix what OSM lacks (new shops, entrances, pick-up points), plus street imagery collected by driver cameras.
- **Their own place database and search**: search runs on their own data, not a paid provider, so each search costs nothing.
- **Their own map stack**: open tools (MapLibre for drawing, open routing), hosted themselves.
- **Giving back**: they send map fixes back to OpenStreetMap.

DokaTrip is already on the same tile and drawing stack. What's missing is the base place layer and search on our own data.

## Decision (proposed)
1. **Import OpenStreetMap places for Cambodia** into `places` with ids `osm:n<id>` (point) / `osm:w<id>` (area, stored at its centre). Source: the Geofabrik Cambodia extract (`cambodia-latest.osm.pbf`, tens of MB), read with a pure-JS PBF reader in a server script. Only things with a name and a traveller-relevant tag:
   - food: `amenity=restaurant|cafe|fast_food|bar|pub|food_court|ice_cream`
   - shopping: `shop=*`, `amenity=marketplace`
   - landmark: `historic=*`, `tourism=attraction`, `amenity=place_of_worship`
   - museum: `tourism=museum|gallery`
   - viewpoint: `tourism=viewpoint`
   - nature: `natural=beach|peak|waterfall|cave_entrance`, `leisure=park|nature_reserve`, `boundary=national_park`
   - other: `tourism=hotel|guest_house|hostel|resort`, `amenity=bank|atm|pharmacy|hospital|fuel`
   Details filled from OSM tags, only when present: `name:en` else `name`, `addr:*` → address, `is_in:province`/`addr:province` → province, country `KH`, `phone`/`contact:phone`, `website`/`contact:website`, `opening_hours` (kept as written), and the matched tags in `tags`.
2. **Weekly refresh**: the import upserts by id and stamps `seen_at`. A place OSM no longer has is deleted if no stop uses it, otherwise hidden. Runs on the VPS from a host cron (`docker compose run --rm api node dist/osm/import.js`), never from the app.
3. **Search and around-the-pin use our own data first**: Doka and OSM places from `places` (name similarity with `pg_trgm`, nearest first, inside the trip's countries). TomTom is asked only when our data has fewer than 3 matches, and only then counts toward the daily cap.
4. **Provider copies shrink**: a TomTom place is stored only when a traveller picks it for a stop; such rows are refreshed as today, never shown in Explore or "around the pin" to other people, and deleted 30 days after no stop uses them. Existing TomTom rows follow the same rule.
5. **Travellers fill the gaps**, as today (pick on map, paste or share a Google Maps link). Sending good additions back to OSM is a later, manual, opt-in step: OSM doesn't accept automated imports without community approval.
6. **Credit**: “© OpenStreetMap contributors” stays visible on every map, including the small pick and preview maps, and on a Data sources line in Profile → About.

## Consequences
- Search and "around the pin" become free and unlimited for places OSM knows; TomTom requests drop to the misses.
- OSM coverage in Cambodia is good in Phnom Penh, Siem Reap and Kampot centre, thinner in villages; travellers' additions matter more there.
- Our `places` table grows to tens of thousands of rows for Cambodia; GiST and trigram indexes already exist. Other countries are a later import (one extract each).
- ODbL: we may keep and use the data freely with attribution. If we ever publish the place database itself, the OSM-derived part must be shared under ODbL too. Traveller additions mixed into it count as derived data.
- New server dependency (PBF reader) and a weekly job on the VPS; the app doesn't change except credits and source labels (“from OpenStreetMap”).
