# Doka API

Express 5 + Better Auth + Drizzle on Postgres / PostGIS (ADR-0013). Rules: root `CLAUDE.md` → Backend rules.

## Run locally

```sh
cd server
npm install
cp .env.example .env            # then set AUTH_SECRET: openssl rand -base64 32
npm run db:up                   # Postgres + PostGIS (doka, doka_test) and S3 storage (SeaweedFS, port 9100, buckets doka, doka-test)
npm run db:migrate
npm run dev                     # http://localhost:4000
```

Phone over USB: `adb reverse tcp:4000 tcp:4000` and `adb reverse tcp:9100 tcp:9100` (photo links), app `.env.local`: `EXPO_PUBLIC_API_URL=http://localhost:4000`.

## Checks

```sh
npm run typecheck && npm run lint && npm test
```

Tests run against the `doka_test` database (migrated and emptied before each run).

## Endpoints

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/health` | — | process up |
| GET | `/health/ready` | — | database reachable, else 503 |
| POST | `/api/auth/sign-up/email` | — | `{ name, email, password }` (8–128 chars); sets the session cookie |
| POST | `/api/auth/sign-in/email` | — | `{ email, password }`; same 401 for wrong password and unknown email |
| POST | `/api/auth/sign-out` | session | |
| GET | `/api/v1/me` | session | `{ id, name, email, username, homeCurrency, avatarUrl }` (`avatarUrl` is a 1 h signed link) |
| PATCH | `/api/v1/me` | session | `{ name?, homeCurrency?, username? }`, unknown fields → 400, taken username → 409 `username_taken` |
| GET | `/api/v1/usernames/:username` | session | `{ available: true }` or `{ available: false, reason }` |
| POST | `/api/v1/me/avatar` | session | multipart field `avatar`, one image up to 8 MB; re-encoded to a 512 px WebP without metadata; 413 too large, 415 not an image |
| DELETE | `/api/v1/me/avatar` | session | removes the photo and its stored file |
| GET | `/api/v1/trips` | session | my trips, by start date (max 200) |
| POST | `/api/v1/trips` | session | `{ id?, name, destination, startDate, endDate, currency, status?, budget?, origin?, guests? }` → 201; same `id` again returns the same trip; ≤ 90 days |
| GET | `/api/v1/trips/:tripId` | member | |
| PATCH | `/api/v1/trips/:tripId` | owner, editor | any trip field, `budget` / `origin` may be `null`; days follow the dates |
| DELETE | `/api/v1/trips/:tripId` | owner | 204; permanent, removes members and days with it |
| POST | `/api/v1/trips/:tripId/invite-code` | owner | replaces the invite code; the old one never works again |
| GET | `/api/v1/trips/:tripId/sessions` | member | your own day recordings, oldest first |
| PUT | `/api/v1/trips/:tripId/sessions/:sessionId` | owner, editor | `{ dayId, status, startedAt, endedAt? }` → the recording; saving again updates it; 422 `unknown_day`, 409 `id_taken` (someone else's id) |
| GET | `/api/v1/trips/:tripId/sessions/:sessionId/points` | member, owner of the recording | the track, oldest first; up to 20 000 points; 404 for others |
| POST | `/api/v1/trips/:tripId/sessions/:sessionId/points` | owner / editor who made the recording; 1200 calls an hour per person | `{ points: [{ lat, lng, at, gap? }] }` (1–500) → 204; a point at the same `at` is ignored |
| GET | `/api/v1/trips/:tripId/photos` | member | the trip's photos with a file, oldest first, `uri` a 1-hour private link; up to 1000 |
| PUT | `/api/v1/trips/:tripId/photos/:photoId` | member (viewers too); only the person who added it changes it | `{ sessionId?, stopId?, lat, lng, takenAt, width, height, caption? (≤140), isPublic }` → the photo (`uri` null until the file arrives); place filled from the stop; 409 `id_taken` |
| PUT | `/api/v1/trips/:tripId/photos/:photoId/file` | the person who added it | multipart `photo` (≤8 MB) → stored as WebP ≤2048 px, replaces the old file; 404 before the photo is saved, 415 not an image |
| DELETE | `/api/v1/trips/:tripId/photos/:photoId` | the person who added it | 204, also when already gone; removes the file |
| GET | `/api/v1/places/:placeId/photos` | signed in | public photos at the place, newest first, up to 60, with `name`; no location or user id |
| GET | `/api/v1/trips/:tripId/check-ins` | member | everyone's check-ins with server points, oldest first; up to 2000 |
| PUT | `/api/v1/trips/:tripId/check-ins/:checkInId` | member (viewers too) | `{ placeId, stopId?, sessionId?, lat, lng, at, localAt, isMocked }` → the check-in with `points`; scored by the server (`src/points.ts`); marks the matching stop arrived; same id again returns it; 422 `mocked_location` / `too_far` / `duplicate` / `trip_not_active` / `bad_time`, 404 unknown place; announces `points` and `itinerary` |
| GET | `/api/v1/trips/:tripId/expenses` | member | newest first, each with its `shares`; up to 1000 |
| PUT | `/api/v1/trips/:tripId/expenses/:expenseId` | owner, editor | whole expense + `shares` + `updatedAt`; `spentAt` is a local time without a zone (`2027-01-10T19:30:00`); id made on the phone, so retries don't duplicate; an older `updatedAt` than the stored one leaves it as is; 422 `shares_do_not_sum` / `not_a_member`; 409 `id_taken` for an id in another trip; announces `money` |
| DELETE | `/api/v1/trips/:tripId/expenses/:expenseId` | owner, editor | 204, also when already gone; announces `money` |
| POST | `/api/v1/trips/:tripId/expenses/:expenseId/receipt` | owner, editor | multipart field `receipt` (image, ≤ 8 MB) → the expense with `receipt` (1-hour link); stored as WebP ≤ 1600 px without EXIF, the old photo is deleted; 404 unknown expense, 415 not an image |
| DELETE | `/api/v1/trips/:tripId/expenses/:expenseId/receipt` | owner, editor | removes the photo → the expense |
| GET | `/api/v1/trips/:tripId/settlements` | member | newest first; up to 1000 |
| PUT | `/api/v1/trips/:tripId/settlements/:settlementId` | owner, editor | `{ from, to, amount, settledAt }`; saved once per id; announces `money` |
| GET | `/api/v1/trips/:tripId/budget` | member | category rows (food, transport, stay, tickets, shopping, other), ordered |
| PUT | `/api/v1/trips/:tripId/budget` | owner, editor | `{ total?, rows: [{ category, limit?, extra }] }` replaces the trip total and every row in one go; one row per category; announces `budget` |
| GET | `/api/v1/trips/:tripId/days` | member | ordered by date |
| PUT | `/api/v1/trips/:tripId/days/:dayId/order` | owner, editor | `{ ids }` → 204; ids from other days are ignored |
| GET | `/api/v1/trips/:tripId/stops` | member | ordered by position, max 2000 |
| POST | `/api/v1/trips/:tripId/stops` | owner, editor | 201; added at the end of its day; idempotent on `id` |
| PATCH | `/api/v1/trips/:tripId/stops/:stopId` | owner, editor | `dayId`, `time`, `notes`, `expectedCost`, `visit`; `null` clears; a new day puts it last |
| PUT | `/api/v1/trips/:tripId/stops/:stopId` | owner, editor | saves the whole stop with its position (undo, check-in) |
| DELETE | `/api/v1/trips/:tripId/stops/:stopId` | owner, editor | returns the removed stop for undo |

Live updates: Socket.IO at path `/live`, signed in with the session cookie. Emit `watch` with a trip id (ack `true` for members, `false` otherwise) to join that trip's room; after every successful write members get `changed` `{ tripId, topic }`, topic `trip`, `members` or `itinerary`. Events carry no data, so the app refetches through the normal API with its own access checks.
| GET | `/api/v1/trips/:tripId/members` | member | owner first; `name` from the account or the guest name; `photo` = 1 h signed link when the traveler has one |
| POST | `/api/v1/trips/:tripId/members` | owner, editor | `{ name }` adds a guest → 201 |
| PATCH | `/api/v1/trips/:tripId/members/:memberId` | owner | `{ role: 'editor' \| 'viewer' }`; the owner can't change (403 `owner_locked`) |
| DELETE | `/api/v1/trips/:tripId/members/:memberId` | owner | 204; not the owner |
| GET | `/api/v1/invites/:code` | session | `{ trip, members }` preview without budget or starting point |
| POST | `/api/v1/invites/:code/join` | session | joins as editor (again = no change) |

Trip routes answer 404 to anyone who isn't a member (the trip's existence isn't revealed) and 403 when a member's role can't do the action. Invite codes are 10 characters (dashes and lower case accepted). Invite lookups: 60 per 10 minutes per address and 10 wrong codes per hour per account. Invite codes come from the `invite_codes` ledger and are never reissued, even after a trip is deleted.

`/api/auth/*` is Better Auth's; its errors use Better Auth's shape `{ code, message }`. Everything under `/api/v1` uses `{ error, code }`.

Sign-in and sign-up are limited to 10 attempts per IP per 15 minutes; all of `/api` to 300 requests per minute. Address lookups (`/places/address`, Nominatim) are capped at 60 a minute for everyone together (Nominatim allows 1 a second). Per account: 30 check-in attempts an hour (also counting refused ones) and 300 image uploads an hour (journey photos, receipts and avatars together); past either the API answers 429 `rate_limited`. Invite codes: 60 tries per IP per 10 minutes and 10 wrong codes per account an hour; places: 150 requests per account per 10 minutes.

## Place details stored

Every place keeps what its source gives: `address`, `province`, `country` (ISO-2), `phone`, `website`, `hours` (text per day), `tags` (provider kinds) and, for traveller places, the Google Maps `link`. TomTom details are asked with `openingHours=nextSevenDays`. Google details add `formattedAddress` (same SKU as before); phone, website and hours from Google would move the call to the Enterprise SKU, so they are left out on purpose. `POST /places` accepts the optional `address`, `province`, `country`, `phone`, `website` (http/https only) and `link` (Google Maps hosts only).

## Nearby size

`GET /api/v1/places/nearby` takes an optional `radius` of 150 (default), 500, 1000 or 2000 metres; any other value answers 400. It applies to both traveller places and the provider lookup.

## Map share links

`GET /api/v1/places/link?url=https://maps.app.goo.gl/…` (signed in) follows the short link's redirects (max 5, 5 s each) and answers `{ url }` with the full Google Maps link; the app reads the spot from it. Only `https` Google hosts are followed (`maps.app.goo.gl`, `goo.gl`, `google.com`, `www.google.com`, `maps.google.com`, `consent.google.com`); anything else answers 422 `bad_link`. No Google API key, no cost.

`/places/link` also takes optional `lat` / `lng` (the traveller's position): when the link names no town (“Kep Beach”, Khmer-only names), the name is searched around that point, and a Plus Code is recovered next to it.

A short link is followed twice if Google doesn't redirect the first time; still unresolved → 502 `link_unavailable` (never a 200 with the short link).

Phone share links often open to a place link with no coordinates. For a link with only a name and address, the server looks the name up near the town: our own `places` (similar name within 30 km), then OpenStreetMap's Nominatim (`NOMINATIM_URL`, free, max 1 request per second through `p-throttle`, `User-Agent: DokaTrip/1.0`), then the place provider (counts toward the daily cap); only a result whose name matches is used. The town itself is the city of that name first (Kampot town, not Kampot province). `/places/link` then also answers `place: { name, address, lat, lng, isExact }`: a Plus Code in the link is decoded next to the town (`open-location-code` + the destinations list), otherwise the town's centre with `isExact: false`. The `url` may also be a full `https://www.google.com/maps/place/…` link (read directly, nothing fetched).

## Saved places around you

`GET /api/v1/places/address?lat&lng` (signed in): street, village, commune (Sangkat/Khum), district (Khan/Srok/Krong), city, province, postal code and country at a spot, from Nominatim reverse (`zoom=18`, same 1-per-second gate and User-Agent); `{}` when the lookup fails. New traveller places get these filled automatically unless the app sent them; provider refreshes fill them too.

DokaTrip's own places in search, nearby and around answer `address` as “street, commune, district, city, province” (empty parts and repeats left out, the city alone when nothing else is known), so same-name places can be told apart.

`GET /api/v1/places/around?lat&lng` (signed in): up to 60 places from our own `places` table within 20 km, nearest first, using the same visibility rule as search (no hidden ones, private traveller places only for their maker and trip mates). Never calls the provider and doesn't count toward the daily caps.

## Destinations

`GET /api/v1/fx?base=USD&quote=KHR` (signed in) → `{ rate, asOf }`: today's rate from ExchangeRate-API's free open endpoint (`FX_URL`, no key), stored in `fx_rates` and refreshed after 12 hours; the last stored rate when the source is down; 502 `fx_unavailable` / 422 `unknown_currency`. Show “Rates By Exchange Rate API” somewhere in the app (their terms).

`GET /api/v1/destinations` (signed in) with exactly one of `q` (search by name, “Kep, Cambodia” narrows by country), `country=KH` (its provinces) or `province=KH-7` (its towns, up to 200). Items: `{ id, kind: country|province|city, name, label, country, code, flag, currency, lat, lng, region?, provinceId? }`. Data comes from the bundled `country-state-city` package (250 countries, ~5k provinces, ~148k cities): no external call, no cost. Cambodia's currency is given as USD (how trips there are paid).

## Place search (TomTom now, Google Places API New later)

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/v1/places/search?q=&lat=&lng=&session=` | session | Autocomplete suggestions `{ id, name, address }`; `q` 2–100 chars; `lat`/`lng` = nearest first; `countries` (ISO codes like `KH,TH`, up to 10) limits results to those countries; `session` = one UUID per search |
| GET | `/api/v1/places/:placeId?session=` | session | Place `{ id, name, city, category, lat, lng, radius }`; served from the `places` table when refreshed in the last 30 days, else one Place Details call |
| GET | `/api/v1/places/nearby?lat=&lng=` | session | what's within 150 m of a map pin: traveller places, then the provider's, nearest first, with `distance` in metres (counts as a search) |
| GET | `/api/v1/places/similar?name=&lat=&lng=` | session | visible places within 150 m with a similar name (pg_trgm similarity > 0.3) or any place within 25 m (same spot), best name match first then nearest, max 3; checked before adding |
| POST | `/api/v1/places` | session | traveller place `{ id?, name, city?, category, lat, lng }` → 201 `doka:<uuid>`, private; idempotent on id; `PLACES_ADD_DAILY` (default 10) per account per day |
| POST | `/api/v1/places/:placeId/report` | session | `{ reason: wrong_spot \| closed \| not_real \| duplicate }` → 204; traveller places only (422 otherwise); 3 reports hide it |
| GET | `/api/v1/trips/:tripId/places` | member | places used by the trip's stops (refreshes up to 20 that are over 30 days old) |

Provider: `PLACES_PROVIDER=tomtom` or `google` picks who answers **searches**. Place ids say where they came from: `tomtom:<id>` for TomTom, bare ids for Google, so details and 30-day refreshes always go to the right provider. Switching to Google later keeps every planned TomTom place working, as long as `TOMTOM_KEY` stays in `.env`.

TomTom key (free, no card): sign up at developer.tomtom.com → Dashboard → Keys → copy the default key (or create one with **Search API** enabled) → `server/.env` as `TOMTOM_KEY=...`, `PLACES_PROVIDER=tomtom` → restart the API. The free plan has a daily request limit (about 2,500 non-map requests) and refuses, not charges, past it.

Search and nearby results carry `lat` / `lng` when the provider gives a position (TomTom, traveller places, Google nearby; not Google autocomplete).

Traveller places (`doka:` ids) are visible to their maker and to members of trips that plan them while private; once stops in 2 different trips use one it turns public, and search lists matching ones (max 3, nearest first) before the provider's results, dropping provider results with the same name. Hidden places are never shown. They're our own data, so they're never refreshed.

Cost guard: `PLACES_SEARCH_DAILY` (default 300) and `PLACES_DETAILS_DAILY` (default 150) cap Google calls per day in the `places_usage` table; past the cap the API answers 429 `places_limit` without calling Google. 150 details a day ≈ 4,500 a month, under Google's 5,000 free Pro calls. Per account: 150 place requests per 10 minutes. Without the chosen provider's key the routes answer 503 `places_off` and the app keeps its demo places.

Set up the Google key (once, when switching):
1. Google Cloud console → new project → Billing: link a billing account (a card is required even inside the free amount).
2. APIs & Services → Library → enable **Places API (New)** only.
3. Credentials → Create API key → restrict it: API restriction **Places API (New)**; application restriction **IP addresses** = your VPS IP (leave it off for local testing, or add your home IP).
4. Quotas (Places API (New)): set **Autocomplete requests per day** to 300 and **Place Details requests per day** to 150, so Google itself stops before charging.
5. Billing → Budgets & alerts → budget $1 with email alerts.
6. Put the key in `server/.env` as `GOOGLE_PLACES_KEY=...` (never in the app, never in git) and restart the API.

## Our own places (OpenStreetMap, ADR-0014)

`npm run osm:import` downloads `OSM_EXTRACT_URL` (default the Geofabrik Cambodia extract, about 40 MB) and imports named traveller places as `osm:` rows for `OSM_COUNTRY` (default `KH`): kind from tags (`src/osm/tags.ts`), details from `addr:*`, `phone`, `website`, `opening_hours`, city and province from the nearest town when untagged. Pass a file path to use a downloaded `.osm.pbf` instead. Places OpenStreetMap dropped are deleted, or hidden if a stop uses them; a run that reads fewer than half the current places stops without changing anything. Needs about 600 MB free memory and 4 minutes.

Search and `/nearby` answer from DokaTrip + OpenStreetMap places first (best name match, then nearest, up to 8) and call the provider only when fewer than 3 are found. Provider copies are only visible to the trips that use them; `npm run places:forget` deletes the ones no stop uses after 30 days.

## Schema changes

Edit `src/db/schema.ts`, then `npm run db:generate` and commit the new SQL in `drizzle/`. Never edit a migration that has run anywhere.

## Security review (CP16, 2026-12-21)

An independent review of the API found no high-severity issues. Fixed:
- The invite code is only returned to owners and editors (viewers could join again as editors with it).
- Only owners and editors record days (CP08: viewers can't record); route points have a per-person limit.
- A removed member's live connection leaves the trip room straight away.
- A stop can only use a traveller place (`doka:`) the person can see (422 `unknown_place`).
- A viewer's check-in scores but doesn't mark the shared plan's stop arrived.
- A photo's `sessionId` must be the person's own recording in the trip (422 `unknown_session`); a photo's or expense's `stopId` must be in the trip (422 `unknown_stop`).
- Public photos on the place page carry no exact location or user id.
- Unexpected errors are logged with their kind, code, constraint and stack only, never the failed query or its values.
- A shared cap on address lookups.

## Deploy (VPS)

The VPS runs only the Docker image built from this folder: compiled JS, production packages and migrations, as the `node` user. No source, no `.env`, no app code.

```sh
docker build -t doka-api .
docker run --env-file /etc/doka/api.env doka-api node dist/db/migrate.js
docker run -d --restart unless-stopped --env-file /etc/doka/api.env -p 127.0.0.1:4000:4000 doka-api
```

Jobs, from the host's crontab (same image and env file):

```sh
0 3 * * 1 docker run --rm --env-file /etc/doka/api.env doka-api node dist/jobs/osm-import.js
30 3 * * * docker run --rm --env-file /etc/doka/api.env doka-api node dist/jobs/forget-copies.js
```

The import runs Mondays at 03:00 (Geofabrik updates daily); clean-up runs daily at 03:30. Run the import once by hand after the first deploy.

### Backups

`scripts/backup.sh` (copy it to the VPS, e.g. `/opt/doka/backup.sh`) runs from the host's crontab every night:

```sh
15 2 * * * /opt/doka/backup.sh /etc/doka/backup.env >> /var/log/doka-backup.log 2>&1
```

It dumps the database with `pg_dump --format=custom` (the `postgis/postgis:17-3.5` image, same major version as the server), checks the dump reads back (`pg_restore --list`) before keeping it, stores it in `/var/backups/doka/doka-<UTC time>.dump`, and deletes dumps older than 14 days (`BACKUP_DIR`, `BACKUP_DAYS` change both). `/etc/doka/backup.env` (root only, never in git) holds `DATABASE_URL`, and for an off-server copy `BACKUP_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION` and, for a non-AWS store, `BACKUP_S3_ENDPOINT`. Use a different bucket (ideally a different provider) from the photos bucket, with object versioning or a retention rule. Photos and receipts live in S3 and are not in the dump.

Restore (into an empty database, then point the API at it):

```sh
docker run --rm --env-file /etc/doka/backup.env -v /var/backups/doka:/backups:ro postgis/postgis:17-3.5 \
  sh -c 'pg_restore --no-owner --exit-on-error -d "$RESTORE_URL" /backups/doka-2026-12-21T0215.dump'
```

`RESTORE_URL` is the new empty database (add it to the env file for the restore only). Tested 2026-12-21: a dump of the dev database restored with identical row counts.

Put a TLS reverse proxy (Caddy or nginx) in front; the API trusts one proxy hop for client IPs. `api.env` holds `NODE_ENV=production`, `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `CORS_ORIGINS`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` (a private bucket on any S3-compatible store) and lives only on the VPS.
