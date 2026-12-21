# 11 — Frontend Data Model

This file lists every table and field the app stores today, so the Supabase schema ([05](05-database-schema.md)) can be designed from it. The app's own copy is the local DB (`src/lib/local-db`, zustand persisted in expo-sqlite kv-store — read synchronously on launch, written in the background with `setItemAsync` — schema **v10**). Types live in each feature's `domain/types.ts`.

**Rule:** any change to a stored type, table, field or device store updates this file in the same change, including a line in the change log at the bottom.

Conventions: ids are strings (UUID in the backend). Money is an integer in minor units (`bigint`) with an ISO 4217 code. Dates are `yyyy-MM-dd` (`date`); timestamps are ISO strings (`timestamptz`). `?` means optional (nullable). App names are camelCase; DB columns are snake_case.

## Relationships

```mermaid
erDiagram
  profiles ||--o{ members : "joins as"
  trips ||--o{ members : has
  trips ||--o{ days : has
  days ||--o{ stops : has
  places ||--o{ stops : "visited at"
  trips ||--o{ expenses : has
  members ||--o{ expenses : "paid by"
  stops |o--o{ expenses : "linked to"
  expenses ||--o{ shares : "split into"
  members ||--o{ shares : owes
  trips ||--o{ settlements : has
  trips ||--o{ budgets : has
  trips ||--o{ sessions : has
  days ||--o{ sessions : "recorded on"
  sessions ||--o{ track_points : has
  sessions ||--o{ check_ins : has
  places ||--o{ check_ins : at
  sessions |o--o{ photos : "pinned on"
  stops |o--o{ photos : "moments of"
  places |o--o{ photos : "public moments at"
  profiles ||--o{ stars : gives
  places ||--o{ stars : gets
```

## Tables

### profiles (`Profile`, auth)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | user id | `users.id uuid` (Better Auth) |
| name | string | display name | `users.name text` |
| email | string | | `users.email text unique` |
| homeCurrency | string | ISO code, default USD | `users.home_currency char(3)` |
| username | string \| null | lower case, 3–20 of `a-z 0-9 . _`, starts and ends with a letter or digit, no `..` / `__`, not reserved; unique. Unset until the Make it yours step | `users.username text unique` |
| avatarUrl | string \| null | API: short-lived signed link (1 h) to a 512 px WebP in the private bucket; demo: the local picked file URI | `users.image text` (object key `avatars/<userId>/<uuid>.webp`) |

### trips (`Trip`, planning)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| name | string | "Kampot by the river" | `name text` |
| destination | string | "Kampot, Cambodia" | `destination text` |
| startDate / endDate | date | inclusive | `start_date`, `end_date date` |
| currency | string | trip base currency; all `baseAmount` values use it | `currency char(3)` |
| status | 'planning' \| 'active' \| 'completed' \| 'archived' | follows the dates (phone's date, `fresh`): a planning trip shows as active from its first day, and a planning or active trip shows as completed the day after its last day; changing either date re-sets planning / active / completed and saves it (`redated`); archived stays archived, and a trip completed or started early by hand stays that way until its dates change | `status trip_status` |
| inviteCode | string | 10 chars from `A–Z 2–9` without I O 0 1, shown as `KX7P2-MQ9RT`; unique and never reissued (server `invite_codes` ledger); the owner can replace it | `invite_code text unique` → `invite_codes.code` |
| budget? | money | trip total limit | `budget_minor bigint` |
| origin? | `{ name, lat, lng }` | "Starting from": where the trip begins (e.g. Phnom Penh); defaults in New trip to your exact current position, named by reverse geocoding ("Tuol Kouk, Phnom Penh", nearest known city as fallback), or a city chip; shown on Day 1 | `origin_name text null`, `origin geography(Point) null` |
| createdBy | string | user id | `created_by uuid` |

### members (`MemberRecord`, planning)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| userId? | string | unset for a guest | `user_id uuid null` |
| role | 'owner' \| 'editor' \| 'viewer' | | `role member_role` |
| guestName? | string | name for a guest without an account | `guest_name text` |

The screen-facing `Member` adds `name`, resolved from the profile or `guestName`.

### days (`Day`, planning)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| date | date | one row per trip date; a day outside new trip dates is kept only while it has stops, and the days list hides it once empty (row kept so undo still works) | `date date`, unique (trip_id, date) |

### places (`Place`, planning)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | demo ids `place-…`; OpenStreetMap places `osm:n<id>` (point), `osm:w<id>` (outline), `osm:r<id>` (multi-part site), stored at their centre; traveller places `doka:<uuid>`; provider copies `tomtom:…` or the bare Google place id | `id text` |
| name | string | | `name text` |
| city | string | demo catalogue grouping; Google places: locality, else province, else short address | `city text` |
| category | 'food' \| 'cafe' \| 'bar' \| 'stay' \| 'temple' \| 'landmark' \| 'museum' \| 'nature' \| 'beach' \| 'viewpoint' \| 'activity' \| 'market' \| 'shopping' \| 'transport' \| 'fuel' \| 'money' \| 'health' \| 'other' | 18 kinds, list in `server/src/categories.ts` | `category expense_category` |
| lat / lng | number | | `location geometry(Point,4326)` |
| radius | number | check-in radius in metres; provider places get one by category (money 40; food/cafe/bar/health 50; fuel 60; stay/other 80; museum/shopping/activity/transport 100; landmark/temple/viewpoint/market 120; nature 200; beach 250) | `radius int` |
| blurb? | string | one line for featured places; a place with a blurb is **featured** on Explore | `blurb text null`, `is_featured boolean` |
| image? | string | photo key; Phase A maps it to a bundled photo + credit in `assets/images/places` (`placePhoto`), the backend stores a storage URL and credit | `image_path text null`, `image_credit text null` |
| address? | string | full address (TomTom `freeformAddress`, Google `formattedAddress`, traveller: the Area they confirmed) | `address text null` |
| street? | string | house number + road, from OpenStreetMap at the pin (“Street 184”) | `street text null` |
| village? | string | village / hamlet (Phum) | `village text null` |
| commune? | string | commune or Sangkat / Khum | `commune text null` |
| district? | string | district or Khan / Srok / Krong | `district text null` |
| province? | string | province / state | `province text null` |
| postcode? | string | postal code (Cambodia: 6 digits, province·district·commune) | `postcode text null` |
| — | — | server only: when the weekly OpenStreetMap import last saw this place (`osm:` rows only) | `seen_at timestamptz null` |
| country? | string | ISO 3166-1 alpha-2, e.g. `KH` | `country char(2) null` |
| phone? | string | when the provider has it (TomTom); tap to call | `phone text null` |
| website? | string | `https://…` only | `website text null` |
| hours? | string[] | “Fri 06:00–18:30” per day, from TomTom's next-7-days hours | `hours text[] null` |
| tags? | string[] | the provider's own kinds (“market”, “important tourist attraction”), kept for search and better categories later | `tags text[] not null default '{}'` |
| link? | string | the Google Maps link a traveller shared or pasted (Google hosts only) | `link text null` |

### PlaceSuggestion (search only, not stored)
| Field | Type | Notes |
|---|---|---|
| id | string | provider place id (`tomtom:…` or Google) |
| name | string | main text |
| address | string | secondary text |

### PlaceInput (new traveller place, sent to the API)
| Field | Type | Notes |
|---|---|---|
| name | string | 2–100 chars |
| city? | string | from the phone's geocoder at the pin |
| category | PlaceCategory | picked from chips |
| lat / lng | number | the map pin |

`PlaceSuggestion.distance?` (metres) is filled for "What's here?" results. `ReportReason` = `wrong_spot` \| `closed` \| `not_real` \| `duplicate`.

### stops (`Stop`, planning)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| dayId | string | | `day_id uuid` |
| placeId | string | catalog place id; the server keeps it as text until place search (CP13 step 4) | `place_id text` |
| position | string | fractional index, sort ascending; new and moved stops go to the end of their day | `position text collate "C"` |
| time? | 'HH:mm' | planned time; clearing sends `null` to the API | `time text` (checked `HH:mm`) |
| notes? | string | | `notes text` |
| expectedCost | money | trip currency, 0 = free | `expected_cost_minor bigint` |
| visit? | 'arrived' \| 'skipped' | unset = planned; set by hand or by a check-in | `visit stop_visit null` |
| source? | 'check-in' | the stop was created from a check-in that wasn't on the plan ("Added from check-in") | `source stop_source null` |

### expenses (`Expense`, money)
On the server since 2026-12-20 (migration `0016_finance`). Ids are made on the phone, so saving again with the same id updates instead of duplicating.
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| title | string | | `title text` |
| category | 'food' \| 'transport' \| 'stay' \| 'tickets' \| 'shopping' \| 'other' | | `category text` |
| amount | money | in `currency` | `amount_minor bigint` |
| currency | string | what was paid | `currency char(3)` |
| rate | number | currency → trip currency at save time | `fx_rate double precision` (> 0) |
| baseAmount | money | in trip currency | `base_amount_minor bigint` |
| paidBy | string | member id | `paid_by uuid` → trip_members (a member with money can't be removed: 409 `member_has_money`; `no action` since migration `0020`) |
| stopId? | string | planned stop it belongs to | `stop_id uuid null` (no foreign key) |
| receipt? | string | on the phone that took it: the local image URI; on others: a 1-hour signed link to the server copy (WebP, max 1600 px, EXIF removed) | `receipt_key text null` (S3 key `receipts/<trip>/<expense>/<uuid>.webp`, migration `0019_receipts`) |
| spentAt | local date-time | trip wall-clock time without a zone (`2027-01-10T19:30:00`); day grouping uses its first 10 characters | `spent_at timestamp` (no zone, migration `0017_spent_local`) |
| splitMethod | 'equal' \| 'exact' \| 'percent' \| 'shares' | | `split_method split_method` |
| updatedAt | timestamp | set by the phone on every save; the server keeps the newest edit | `updated_at timestamptz` |
| createdBy | — | server only, who first saved it | `created_by uuid null` → users |

### shares (`Share`, money)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| expenseId | string | | `expense_id uuid` |
| memberId | string | | `member_id uuid` |
| amount | money | trip currency; shares sum to `baseAmount` | `amount_minor bigint` |
| raw? | number | what was typed: exact minor amount, percent or share count | `raw double precision null` |

Server table `expense_shares`: unique (expense, member), amount ≥ 0, deleted with the expense; the shares must add up to `baseAmount` (422 `shares_do_not_sum`).

### settlements (`Settlement`, money)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| from / to | string | member ids, `from` pays `to` | `from_member`, `to_member uuid` |
| amount | money | trip currency | `amount_minor bigint` |
| settledAt | timestamp | | `settled_at timestamptz` |

On the server since 2026-12-20. A payment can't be to yourself; amount > 0; saved once per id and never edited.

### budgets (`BudgetCategory`, money)
Live on the server since 2026-12-20 (`budget_categories`, migration `0015_budget_categories`); `category` is the `expense_category` enum (food, transport, stay, tickets, shopping, other). The app keeps a copy in the local DB for the money screens.
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| category | expense category | one row per category | unique (trip_id, category) |
| limit? | money | cap for the category | `limit_minor bigint null` |
| extra | money | planned costs that are not stops (hotel, passes) | `extra_minor bigint default 0` |

### sessions (`DaySession`, journey)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| userId | string | one open session per user | `user_id uuid` |
| dayId | string | must be a day of the trip (422 `unknown_day`) | `day_id uuid` → days cascade |
| status | 'active' \| 'paused' \| 'ended' | see the state machine in [02](02-domain-model.md); the phone enforces it, the server stores what it is sent | `status session_status` |
| startedAt | timestamp | | `started_at timestamptz` |
| endedAt? | timestamp | set on End day | `ended_at timestamptz` |

### tracks (`TrackPoint[]` per session id, journey)
| Field | Type | Notes | DB column (`track_points`) |
|---|---|---|---|
| lat / lng | number | | `lat`, `lng double precision` |
| at | timestamp | one point per moment: the same `at` again is ignored, so a resent batch adds nothing | `at timestamptz`, primary key (`session_id`, `at`) |
| gap? | true | first point after a pause or a closed app; draw a dotted line before it | `gap boolean default false` |

Locally stored as `Record<sessionId, TrackPoint[]>`; in the backend one row per point with `session_id`. Since CP15 step 2 (migration `0022_day_sessions`) both go to the API through the outbox: `session.save` (start, keyed `start:<id>`, never replaced; later pause / resume / end share key `<id>`), `track.append` (each batch of 10 points). A day and its track are private to the person who recorded it. Legs (the route between two stops) are not stored: the phone cuts the track at the check-ins with the same `sessionId`.

### checkIns (`CheckIn`, gamification; read by journey for legs)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| userId | string | | `user_id uuid` |
| sessionId? | string | open recording day at check-in time; splits the route into legs | `session_id uuid null` |
| stopId? | string | stop it matches: the one passed in, else the same place on the check-in's day; marks it `visit = arrived`. Set later when the user adds an unplanned check-in to the plan | `stop_id uuid null` |
| placeId | string | | `place_id text` (no foreign key) |
| at | timestamp | route time while a walk is live, else now | `at timestamptz` |
| points | `{ key, points }[]` | breakdown; keys `base`, `first_visit`, `planned_stop`, `on_time`; with the API on, the server's are the real ones | `points jsonb` (written only by the server) |
| isPending? | boolean | phone only: the phone's preview, waiting for the server | — |
| — | — | server only: where the phone was | `lat`, `lng double precision` |
| — | — | server only | `created_at timestamptz` |

Since CP15 step 1 (migration `0021_check_ins`): the phone checks the same rules and shows a pending preview; the outbox sends `checkin.create` with the trip's local time (`localAt`) and Android's mock flag; the server checks again and scores. Refused on the server → shows in Sync issues with the reason (`mocked_location`, `too_far`, `duplicate`, `trip_not_active`, `bad_time`); Discard removes the preview. There is no stored status column: a row exists only once the server accepted it.

Lifetime points are not stored: points = sum of the user's check-in points. Badges and levels were removed (ADR-0012).

### photos (`Photo`, journey)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | | `id uuid` |
| tripId | string | | `trip_id uuid` |
| userId | string | who added it | `user_id uuid` |
| sessionId? | string | set when pinned on a recorded day | `session_id uuid null` |
| stopId? | string | set when shared as a stop moment on the Plan tab | `stop_id uuid null` |
| lat / lng | number | walk point (journey) or the stop's place (moment) | `lat`, `lng double precision` |
| takenAt | timestamp | route time of the point for journey photos, so it falls in the right leg | `taken_at timestamptz` |
| uri | string | the local file until it is uploaded; from the API a private link that lasts 1 hour | `file text` (S3 key of a WebP copy, at most 2048 px; null until the file arrives, and the API lists only photos with a file) |
| width / height | number | pixels, for the viewer's aspect ratio; the server replaces them with the stored copy's size | `width int`, `height int` |
| caption? | string | up to 140 chars | `caption text` |
| placeId? | string | the stop's place, filled from `stopId` (the server looks it up) | `place_id text null` |
| isPublic? | boolean | moment shared on the place page for every traveler (owner toggles Public / Only trip in the viewer) | `is_public boolean default false` |
| — | — | server only | `created_at`, `updated_at timestamptz` |

Since CP15 step 3 (migration `0023_photos`): adding a photo queues `photo.save` (key `new:<id>`, never replaced) then `photo.file` (the upload); caption / Public edits queue `photo.save` with key `<id>` after them. Deleting a photo that never reached the server just drops its commands; deleting a sent one queues `photo.delete` 6 seconds later so **Undo** (4-second toast) cancels it. Trip members see every trip photo; only the person who added a photo can change or delete it; public ones show on the place page (`GET /api/v1/places/:placeId/photos`, newest first, up to 60, with the traveler's name). Deleting the trip deletes the files.

### stars (`Star`, places)
| Field | Type | Notes | DB column |
|---|---|---|---|
| id | string | `userId:placeId`, one star per user and place | `primary key (user_id, place_id)` |
| userId | string | | `user_id uuid` |
| placeId | string | | `place_id uuid` |
| at | timestamp | when starred | `created_at timestamptz` |

Public moments are not a table: they are `photos` with `isPublic` and a `placeId`, newest first, with the owner's profile name (`PlaceRepository.moments`).

The leg of a photo is not stored: the app picks the leg whose time span holds `takenAt` (`legFor`).

Legs are not stored: the app splits a session's track at its check-ins (`splitLegs`). The backend may cache them later (`legs` in [05](05-database-schema.md)).

## Demo seed (`src/lib/local-db`)

- Active trip `trip-kampot` "Kampot by the river", starting from Phnom Penh, Kampot, Cambodia, currency **USD**, budget $1,500, yesterday + 4 days, Jane (owner), Dara, Mina.
- 5 Phnom Penh places (Royal Palace, Wat Phnom featured), 20 Kampot places (town, Bokor, salt fields, pepper farm, Kep) with real coordinates; 12 stops over 5 days.
- 8 expenses: USD ones, and riel ones (`currency KHR`, demo rate 4,100 ៛ = $1, `baseAmount` in USD cents) so lists show "$5.00 · ៛20,500".
- Day 1 walk: riverside hotel → Durian Roundabout → Old Market, then back to the hotel after a gap; check-ins at both. Dara (3 check-ins, 135 pts) and Mina (1, 50 pts) also checked in on day 1, so the leaderboard has Dara first and Jane second.
- Featured places (with a blurb): Old French Bridge, Bokor Hill Station, La Plantation, Kep Crab Market; two each in Paris and Bali.
- Public moments (`moments.ts`): 7 CC0 Wikimedia Commons photos (remote URLs) by Lena, Arun and Sofia (travelers outside the trip, profiles only) and Dara and Mina: 4 at Bokor, 1 each at Kep Crab Market, La Plantation and Old Market (Mina's, a stop moment on Kampot day 1). 9 stars, e.g. Bokor has 4.
- Other trips: Paris (planning), Bali (completed), Seoul (Mina's, joinable with `SEOULHAN26`).

## Device-only stores (never synced)

| Store (kv key) | Shape | Use |
|---|---|---|
| `session` | `{ userId }` | demo sign-in (no API URL) |
| `tripwithdoka_cookie`, `tripwithdoka_session_data` | Better Auth Expo client | API session (CP12): session cookie and cached session, SecureStore |
| `recent-currencies` | `{ codes: string[] }` | last 5 picked currencies |
| `fx-rates` (v1) | `{ pairs: Record<"USD:KHR", { rate, asOf }> }` | last exchange rate seen per currency pair, for saving expenses offline (CP14) |
| `outbox` (v1) | `{ commands: { id, tripId, type, key, body, createdAt, attempts, nextAt, status: 'ready' \| 'failed', error? }[] }` | money changes waiting for the server (CP14): `expense.upsert`, `expense.delete`, `settlement.upsert`, `receipt.upload` / `receipt.delete` (key `<expenseId>:receipt`, body `{ uri }`); `key` is the expense / payment id, a newer change for the same key replaces a waiting one |
| `recent-places` | `{ byUser: Record<userId, Place[]> }` | last 14 places picked in the stop picker per account, newest first, no duplicates (`addRecent`); whole `Place` kept so picking one again needs no search or details request; cleared for that account on **Sign out**; phone only |
| `budget-alerts` | `{ reached: Record<"tripId:category", 'ok' \| 'warning' \| 'over'> }` | show each 80 % / 100 % alert once |
| `alert-settings` | `{ budget: boolean, nearby: boolean }` | Profile → Alerts switches; `budget` default true, `nearby` default false (ADR-0015) |
| `stop-alert:<stopId>:<yyyy-MM-dd>` | `'sent'` | written by the geofence task so each stop alerts once a day; one tiny key per alert |
| geofences (OS, task `stop-alerts`) | `{ identifier: "tripId\|stopId\|place name", latitude, longitude, radius }[]` | today's open stops of active trips, radius ≥ 100 m, max 20; rebuilt whenever trips, stops or the switch change; cleared on sign-out |
| `demo-position` | `{ teleport?: { placeId, lat, lng } }` | Dev menu "Teleport to place"; wins over the walk position |
| `location-access` | `{ access: 'unknown' \| 'granted' \| 'denied' }` | mirrors the real foreground permission (`expo-location`, ADR-0008): `granted`; `denied` only when the system will not ask again (then the app offers Open Settings); else `unknown`. Re-read on launch and every time the app comes back to the foreground |
| `appearance` | `{ mode: 'auto' \| 'light' \| 'dark' }` | Profile → Appearance; default `auto` follows the phone. Applied app-wide with `Appearance.setColorScheme` (`useApplyAppearance` in the root layout) |
| gps (memory only) | `{ fix?: { lat, lng, at }, precise: number }` | latest real position from `watchPositionAsync`; lowest priority after teleport and walk. `precise` counts open screens that need turn-by-turn accuracy (Navigate); 0 means battery saver. Paused while the app is in the background |
| walk (memory only) | `{ sessionId, live, total, isMoving }` | simulated walk; points flush to `tracks` every 10 |

## Change log

- 2026-12-21 — Alerts (ADR-0015): device-only stores `alert-settings`, `stop-alert:<stopId>:<date>` and the OS geofences for today's stops. Nothing synced, no schema change.

- 2026-12-21 — CP16 security: `Trip.inviteCode` is optional (viewers don't receive it); `Moment` keeps only `id, placeId, takenAt, width, height, caption, isPublic, uri, name`. No schema change.

- 2026-12-21 — CP16: migration `0024_foreign_key_indexes` (indexes only, no field changes).

- 2026-12-21 — CP15 step 3, no version bump: journey photos on the server (migration `0023_photos`, files in S3 as WebP), `Moment` no longer carries `tripId` / `sessionId` / `stopId`. Outbox commands `photo.save`, `photo.file`, `photo.delete`.

- 2026-12-21 — Trip status also completes by date: a planning or active trip shows as completed once its end date has passed; changing the dates of a completed trip reopens it. No schema change.

- 2026-12-21 — CP15 step 2, no version bump: day recordings and track points on the server (migration `0022_day_sessions`); `track_points` uses `lat`/`lng` columns and the (`session_id`, `at`) key instead of a PostGIS point and its own id; no `accuracy_m` / `speed_mps` yet. Outbox commands `session.save`, `track.append`.

- 2026-12-21 — CP15 step 1, no version bump: check-ins on the server (migration `0021_check_ins`, `points jsonb` instead of a `points_ledger` table). `CheckIn.isPending` (phone only). The GPS fix carries `isMocked` from Android (not stored). Outbox command `checkin.create`.

- 2026-12-20 — CP14 step 5: receipt photos sync. Server `expenses.receipt_key` (migration `0019_receipts`); the API answers `receipt` as a signed link. Phone keeps its own local file; other phones get the link. Migration `0020_money_member_keys`: the four money → member foreign keys are `no action` instead of `restrict`, and deleting a trip clears its payments and expenses first (deleting a trip with expenses used to fail).

- 2026-12-20 — CP14 step 4: live exchange rates. New device store `fx-rates`; server table `fx_rates(base, quote, rate, as_of, fetched_at)` (migration `0018_fx_rates`, primary key base + quote). `Expense.rate` now comes from the server at first save (offline: last known, then the demo rate) and is kept on edits while the currency is unchanged.

- 2026-12-20 — CP14 step 2: new device store `outbox`. With the API on, expenses and payments are saved in the local DB first and sent through the outbox; reading money pulls the trip's expenses and payments from the server into the local DB and keeps local ones that are still waiting (and hides ones waiting to be deleted). `spent_at` is now `timestamp` without a zone (migration `0017_spent_local`) because `spentAt` is the trip's local time. Local receipts are kept when the server copy replaces an expense.

- 2026-12-20 — CP14 step 1, no version bump: expenses, shares and settlements on the server (migration `0016_finance`: enum `split_method`, tables `expenses`, `expense_shares`, `settlements`). `Expense.updatedAt` added for the newest-edit-wins rule. Receipts stay on the phone for now.

- 2026-12-20 — CP13, no version bump: budgets on the server. Migration `0015_budget_categories` (`expense_category` enum, `budget_categories` with unique trip + category, amounts ≥ 0, cascade with the trip). `GET/PUT /api/v1/trips/:tripId/budget` saves the trip total and all category rows at once; trip mates' screens refresh through the live `budget` topic. Local ids for budgets from the server are UUIDs.

- 2026-12-20 — ADR-0014 accepted. Server migration `0014_osm_seen`: `places.seen_at`. `osm:` places imported weekly from OpenStreetMap (about 17,500 in Cambodia); search and “what’s here” answer from DokaTrip + OpenStreetMap places first and ask TomTom only below 3 matches; TomTom/Google copies are visible only to trips that use them and forgotten 30 days after their last refresh when no stop uses them. No app data change (new id prefix only).

- 2026-12-17 — Server migration `0013_address_parts`: `places` gains `street`, `village`, `commune`, `district`, `postcode`. Filled from OpenStreetMap reverse lookup (Nominatim) at the pin when a traveller adds a place without them, and on each provider refresh; a traveller's own values win. `Place`/`PlaceInput` gain the same optional fields, new `Address` type and `ItineraryRepository.addressAt(spot)`. No local DB version bump (optional fields).

- 2026-12-17 — Trip status follows the dates (planning → active on the first day, re-set when the start date changes); `GET /days` and the local days list hide empty days outside the trip dates. No schema change.

- 2026-12-17 — Server migration `0012_more_categories`: `place_category` gains `cafe`, `bar`, `stay`, `temple`, `beach`, `activity`, `market`, `transport`, `fuel`, `money`, `health` (18 kinds). Provider types map to them (temples, hotels, ATMs, pharmacies… no longer land in landmark/other); existing rows keep their kind until the next provider refresh. No local DB version bump (wider union only).

- 2026-12-17 — Server migration `0011_place_details`: `places` gains `address`, `province`, `country`, `phone`, `website`, `hours`, `tags`, `link` (all optional; `tags` defaults to empty). Provider refreshes overwrite them (cleared when the provider no longer has them). `Place` and `PlaceInput` gain the matching optional fields; no local DB version bump (optional fields).

- 2026-12-17 — `ItineraryRepository.savedAround(spot)`: saved places within 20 km, kept into the local `places` map like trip places. No new stored fields.

- 2026-12-17 — `Destination` is now `{ id, kind, name, label, country, code, flag, currency, lat, lng, region?, provinceId? }` (was `{ city, … }`); not stored. `Trip.destination` stays the label text (“Kampot, Cambodia”, “Cambodia”); the search area resolves it through `useDestination(label)`. New trip draft holds the picked `place` while open.

- 2026-12-17 — New phone-only store `recent-places` (search history: last 14 picked places per account). No local DB version bump; not sent to the server.

- 2026-12-17 — `PlaceSuggestion.lat?` / `lng?` (TomTom and traveller places) for distance from you; not stored. App display name DokaTrip (ids unchanged).

- 2026-12-17 — CP13 step 5, no version bump: traveller places. `Place.id` can be `doka:<uuid>`; new `ItineraryRepository.nearbyPlaces`, `similarPlaces`, `addPlace`, `reportPlace`; types `PlaceInput`, `ReportReason`, `PlaceSuggestion.distance`. Saved places go into the local `places` map like searched ones.

- 2026-12-17 — `Destination.code` (ISO country). Place search sends an `Area { lat, lng, countries[] }` (`searchArea`); not stored.

- 2026-12-17 — Demo places (`place-…`) stay in the local `places` map so old stops still show, but the stop picker no longer lists them; `localItinerary.searchPlaces` searches them by name, nearest first, in demo mode only.

- 2026-12-17 — Place ids from search can start with `tomtom:` (TomTom is the first provider; Google later). No app change.

- 2026-12-17 — CP13 step 4, no version bump: real place search. Picking a Google suggestion stores the `Place` in the local `places` map (`keepPlaces`); loading a trip's stops also brings the trip's places (`GET /trips/:tripId/places`). New `ItineraryRepository.searchPlaces(query, session, near?)` and `place(id, session?)`.

- 2026-12-17 — CP13 steps 2–3, no version bump: with the API on, days and stops load from the server and replace that trip's local copy (`keepDays`, `keepStops`). `ItineraryRepository.updateStop`, `removeStop` and `reorder` now take `tripId` first. A check-in on a planned stop also marks it arrived on the server, and **Add to plan** saves the new stop there. Another member's change refreshes the trip, members or plan live.

- 2026-12-17 — v18 (reseed): invite codes are 10 characters (`KPT27ARVR4`, `PRS4LVSEN8`, `BALUBUD3SK`, `SEOULHAN26`); new ones come from `expo-crypto` random bytes on the phone (demo) or the server. `TripRepository.newInviteCode(tripId)`.

- 2026-12-17 — CP13, no version bump: `Member.photo?` (signed link to the traveler's profile photo, from the API; not stored in the local copy). Deleting a trip removes it and everything linked to it on the phone too: members, days, stops, expenses and their shares, settlements, budgets, journey sessions and tracks, check-ins and photos (it used to leave money, journey and points rows behind).

- 2026-12-17 — CP13 step 1, no version bump: with the API on, trips and members come from the server; the app keeps a copy of each loaded trip (and its local days) and of each loaded member list in the local DB so screens still on local data (plan, money, journey) keep working. Copied members store the display name in `guestName`. `findByCode` returns `{ trip, members }` (the invite preview: no `budget`, no `origin`). Trip ids are made on the phone and sent with the create, so a retried create doesn't duplicate.

- 2026-12-17 — v17 (reseed): `Profile.username` and `Profile.avatarUrl`. Demo profiles get usernames (`jane.traveler`, `sokdara`, `mina.park`, `lena.h`, `arun.m`, `sofia.reyes`). Server: `users.username` (unique, migration `0003_username`); `users.image` now stores the avatar object key and `GET /api/v1/me` returns `{ id, name, email, username, homeCurrency, avatarUrl }`.

- 2026-12-17 — With the API on, the session is Better Auth's cookie in SecureStore (`tripwithdoka_cookie`, `tripwithdoka_session_data`) instead of the demo `session` key; the signed-in user's profile is copied into the local `profiles` table on load and save. Demo mode (no `EXPO_PUBLIC_API_URL`) unchanged.
- 2026-12-17 — Backend (CP12): profiles live in the API's `users` table (Better Auth) with `home_currency`; served by `GET / PATCH /api/v1/me` as `{ id, name, email, homeCurrency }`. App storage unchanged so far.
- 2026-12-17 — v16 (reseed): three private demo photos on the Kampot trip (Jane ×1, Dara ×2) dated 2–9 h before seeding, so trip stories have content. Stories are derived from `photos` (by `userId`, `takenAt` within 24 h) plus featured places; no new table. Viewed story slides are session-only UI state (`useSeen`, not persisted).
- 2026-12-17 — v14 (reseed): `badges` table removed, check-in results no longer return badges, no level (ADR-0012). Device: `gps` store gains `precise`; location is watched in battery-saver mode (Balanced, 25 m / 15 s) except on Navigate (best accuracy, 5 m / 2 s) and stops in the background.
- 2026-12-14 — Storage: kv-store writes are async (`setItemAsync` / `removeItemAsync`) so saving the local DB no longer blocks the UI; reads stay sync at launch. No shape change.
- 2026-12-14 — New device-only store `appearance` (`mode: 'auto' | 'light' | 'dark'`, default `auto`) for the Profile dark mode choice.
- 2026-12-14 — Fix: `location-access` re-syncs with the system permission when the app returns from Settings; `denied` means "can't ask again".
- 2026-12-14 — v13 (reseed): 5 Phnom Penh places (Royal Palace and Wat Phnom featured; Royal Palace photo). Device: real GPS fix store (ADR-0008).
- 2026-12-14 — v12 (reseed): `Trip.origin` ("Starting from"); Kampot starts from Phnom Penh. Destinations catalogue gained `lat` / `lng` (`nearestCity`).
- 2026-12-14 — no version bump: `Trip.origin` from "my location" now stores the exact GPS point and a reverse-geocoded name instead of the nearest city's.
- 2026-12-14 — no version bump: `Expense.receipt` can now come from a bank screenshot shared into the app (still a local file URI); amount, currency and title may be prefilled from it (ADR-0010). `Trip.origin` can be a spot picked on the map (exact point + reverse-geocoded name).
- 2026-12-14 — v11 (reseed): `Photo.placeId`, `Photo.isPublic` (public moments on the place page); `stars` table; 3 traveler profiles and seeded public moments + stars.
- 2026-12-14 — v10 (no reseed needed for old data, reset demo to see pictures): `Place.image` on the 8 featured places, with sample photos (credited).
- 2026-12-14 — v10 (no reseed): `Stop.source = 'check-in'`; check-ins match the day's stop for the place by themselves; `addToPlan(checkInId)` creates an arrived stop at the check-in time and links it.
- 2026-12-14 — v10: `badges` table (CP11); `Place.blurb` marks featured places; friends' check-ins seeded for the leaderboard.
- 2026-12-14 — v9: active demo trip moves from Tokyo (JPY) to Kampot, Cambodia (USD with riel expenses); ids `*-tokyo-*` become `*-kampot-*`; Tokyo places replaced by Kampot places. No field changes.
- 2026-12-14 — v8: `CheckIn.stopId`, `CheckIn.points`, `sessionId` optional (CP10); device store `demo-position`.
- 2026-12-14 — v7: `photos` table (CP09); `Stop.moments` removed, stop moments are now `photos` rows with `stopId`.
- 2026-12-14 — v6: `sessions`, `tracks`, `checkIns` tables (CP08 journey); seeded finished Tokyo day 1.
- 2026-12-14 — v5: `Stop.visit`, `Stop.moments` (Plan arrived / skipped, moment photos).
- 2026-12-14 — v4: `BudgetCategory.extra`; `limit` optional (CP07).
- v3: `expenses`, `shares`, `settlements`, `budgets` (CP06).
