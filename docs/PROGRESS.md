# Progress

Current checkpoint: **CP15** — CP14 done 2026-12-21, CP13 done 2026-12-20. Previous: **CP14** — trips, members and itinerary on the Express API (ADR-0013). Phase A screens are built; their on-device checks (CP00–CP11) stay open and are done alongside.

Tick a checkpoint only when every acceptance criterion in its file passes and the Definition of Done (doc 09) holds. Add a short note (date, anything surprising, follow-ups).

Order is **frontend first**, and Phase A is **UI/UX only** on demo data. See [ADR-0006](./adr/0006-frontend-first-local-repositories.md) and [ADR-0007](./adr/0007-ui-first-phase-a.md).

| CP | Title | Phase | Status | Notes |
|----|-------|:-----:|:------:|-------|
| 00 | [Project setup & tooling](./checkpoints/CP00-project-setup.md) | A | 🟨 | Done except opening in Expo Go on the phone |
| 01 | [Design system & app shell](./checkpoints/CP01-design-system-and-shell.md) | A | 🟨 | Built; needs a look on the phone (light + dark) |
| 02 | [Local data layer & mock auth](./checkpoints/CP02-local-data-and-mock-auth.md) | A | 🟨 | Built and unit-tested; needs the sign-in / restart / reset check on the phone |
| 03 | [Trips & members (UI)](./checkpoints/CP03-trips-and-members.md) | A | 🟨 | Built; web-previewed light/dark, viewer mode, long flows; needs the phone check |
| 04 | [Itinerary & places (UI)](./checkpoints/CP04-itinerary-and-places.md) | A | 🟨 | Built; web-previewed (drag, add, remove + undo, dark, viewer); map + Expo Go need the phone check |
| 05 | [Money UI](./checkpoints/CP05-money-ui.md) | A | 🟨 | Built; web-previewed in the gallery (light / dark); keypad + VoiceOver / TalkBack need the phone check |
| 06 | [Expenses & split (UI)](./checkpoints/CP06-expenses-and-split.md) | A | 🟨 | Built; web-previewed (add in 2 taps, edit in USD, delete + undo, settle, empty, dark); camera + phone check pending |
| 07 | [Budget (UI)](./checkpoints/CP07-budget-dashboard.md) | A | 🟨 | Built; web-previewed (ring, categories, by day, category list, edit, alert toast, planned-only trip, dark); phone check pending |
| 08 | [Journey map (UI)](./checkpoints/CP08-journey-map.md) | A | 🟨 | Built; web-previewed (start, permission, live walk, pause gap, reload resume, end, seeded day, dark); phone check pending |
| 09 | [Photos & legs (UI)](./checkpoints/CP09-photos-and-legs.md) | A | 🟨 | Built; web-previewed (add to past day, grid, leg detail + spend, viewer + caption, Plan moments); phone check pending (pinch, camera, map markers) |
| 10 | [Check-ins & points (UI)](./checkpoints/CP10-check-ins-and-points.md) | A | 🟨 | Built; web-previewed (Explore no position / teleport, reasons, success, duplicate, journey check-in, dark + Reduce Motion); phone check pending |
| 11 | [Badges, leaderboard, summary & replay (UI)](./checkpoints/CP11-badges-leaderboard-summary-replay.md) | A | 🟨 | Built; web-previewed (Points, badge celebration, Profile progress, Summary, Replay, Explore featured); phone UX review pending |
| 12 | [Express API & real auth](./checkpoints/CP12-backend-and-auth.md) | B | ✅ | Done 2026-12-17: API auth, usernames, profile photos; phone-checked |
| 13 | [Planning sync](./checkpoints/CP13-planning-sync.md) | B | ✅ | Done 2026-12-20 (trips, members, itinerary, live updates, places, OpenStreetMap, budgets) |
| 14 | [Offline outbox & finance sync](./checkpoints/CP14-offline-outbox-and-finance-sync.md) | B | ✅ | Done 2026-12-21 (money on the API, outbox, sync status, live rates, receipts) |
| 15 | [Journey & gamification sync](./checkpoints/CP15-journey-and-gamification-sync.md) | B | 🟨 | Steps 1–3 (check-ins, day recordings, photos) done 2026-12-21; phone check next |
| 16 | [Hardening](./checkpoints/CP16-hardening.md) | C | 🟨 | Steps 1–4 (limits, crash reports, backups and indexes, a11y / performance / security checks) done 2026-12-21; step 5 Maestro flows written, first run on the phone next |
| 17 | [Dev build, background location & release](./checkpoints/CP17-dev-build-background-and-release.md) | C | ⬜ | |

Legend: ⬜ not started · 🟨 in progress · ✅ done

## Log

- 2026-12-21 — Alerts (ADR-0015): `expo-notifications` + `expo-task-manager`. Budget alerts become notifications when the app is not in front; nearby stop alerts via OS geofencing around today's open stops (works with the app closed, once per stop per day, opt-in with "Allow all the time"). Profile → Alerts switches; tap opens Budget / Journey. 210 app tests. Needs a new dev build.

- 2026-12-21 — CP16 step 5: 5 Maestro golden flows in `e2e/` (plan a trip, invite, money, journey, offline) with shared steps; Maestro 2.14 + Java 17 on Windows; `npm run e2e` via `scripts/e2e.sh` (doc 09). Waiting for the phone to run them.

- 2026-12-21 — Icon work parked (owner: "not good at all, let's move on"): app icon, logo files and `LogoMark` restored to the mascot icon and D-with-pin mark; every option kept in `assets/brand/icon-options/` (doc 07).
- 2026-12-21 — Doka pin reworked (owner: "it is like an alien"): round sparkly eyes, cheeks, smile, wings and attached horns; icon images, brand files and `LogoMark` regenerated (doc 07).
- 2026-12-21 — App icon and logo changed to the Doka pin (symmetric flat blue pin with Doka's yellow horns and cut-out eyes, in the style of the owner's reference sheet); icon images, brand files and `LogoMark` regenerated (doc 07).
- 2026-12-21 — App icon and logo: the Doka D (option K, flat blue D with Doka's horns, face and pin tail on sky `#EAF1FF`). New `icon`, Android adaptive foreground / background / monochrome, favicon and splash in `assets/images/`; logo files in `assets/brand/`; `LogoMark` redrawn. Needs a native rebuild to show on the phone (doc 07).

- 2026-12-21 — CP16 step 4, part 2: API security review; fixed viewers seeing the invite code and recording days, removed members still hearing live updates, private places usable as stops, and smaller leaks. 172 API tests.

- 2026-12-21 — CP16 step 4, part 1: screen readers say amounts in full ("500,000 Cambodian riels"); the Split expense list only draws visible rows. 207 app tests.

- 2026-12-21 — CP16 step 3: nightly database backups with a tested restore; indexes added for the foreign keys that had none. 166 API tests.

- 2026-12-21 — CP16 step 2: error screen on every screen (Try again), crash reports through Sentry when a key is set. 206 app tests.

- 2026-12-21 — CP16 started. Step 1: per-account limits on check-ins (30 an hour) and image uploads (300 an hour). 166 API tests.

- 2026-12-21 — Navigate: the destination is the place's category pin instead of a dot.

- 2026-12-21 — CP15 step 3: journey photos uploaded to the server (offline-safe, Undo on delete), shared with the trip, public ones on the place page. 165 API tests, 205 app tests.

- 2026-12-21 — Fix: a trip whose last day has passed now shows as completed (it stayed active).

- 2026-12-21 — CP15 step 2: day recordings and their routes saved on the server (offline-safe, private to the walker). Fixed a test race: the places tests no longer wipe other tests' places. 160 API tests, 201 app tests.

- 2026-12-21 — Map like the owner's Grab example: grey roads, near-white land, labels coloured by type; flat category-coloured pins in the logo's shape; new-place pins show the logo mark.

- 2026-12-21 — CP15 started. Step 1: check-ins scored on the server (mock locations refused, live leaderboard, offline queue). 157 API tests, 199 app tests.

- 2026-12-21 — Logo: clean DokaTrip logo (blue “D” with a yellow map pin + wordmark), light, white, symbol and app-icon versions in `assets/brand/` (owner request).

- 2026-12-21 — Map: lighter, cleaner light style (white roads, yellow/orange main roads, light blue water, green parks), built by `npm run map:styles` (owner request).

- 2026-12-21 — CP14 done: owner checked on the phone; 3 expenses reached the server once each, no duplicates. Next: CP15 (journey and gamification sync).

- 2026-12-20 — CP14 step 5: receipt photos sync (outbox upload, private bucket, migration `0019`); fixed deleting a trip with expenses (migration `0020`). Code for CP14 done; on-phone checks open. 147 API tests, 190 app tests.
- 2026-12-20 — CP14 step 4: live exchange rates (ExchangeRate-API free endpoint via `/api/v1/fx`, migration `0018_fx_rates`, last rate kept on the phone for offline). 144 API tests, 188 app tests.
- 2026-12-20 — CP14 step 3: sync pill in the trip header and a working Sync issues sheet (Try again / Discard). 184 app tests.
- 2026-12-20 — CP14 step 2: offline outbox for expenses and payments (saved on the phone first, sent when online, no duplicates); `spent_at` as local time (migration `0017`). 183 app tests, 139 API tests.
- 2026-12-20 — CP14 started. Step 1: expenses, shares and settlements on the API (migration `0016_finance`, live topic `money`, 139 API tests).

- 2026-12-20 — CP13 closed: budget categories on the API (migration `0015_budget_categories`, `GET/PUT /api/v1/trips/:tripId/budget`, live `budget` topic, app `apiMoney` budgets); second-account join + live update within 2 s covered by an API test; CP03/CP04 rules checked against the API tests. Restored the original `expo-secure-store` web file. 129 API tests, 172 app tests.
- 2026-12-20 — CP13 step 6 (ADR-0014): our own places from OpenStreetMap. Weekly import (`osm:import`, 17,508 Cambodian places incl. Angkor Wat, Royal Palace, Ta Prohm), search and “what’s here” from our data first (TomTom only below 3 matches, 0 TomTom calls in the Kampot checks), TomTom copies private to their trips and forgotten after 30 days (`places:forget`), source labels, Data sources line in Profile, VPS cron in the server README. Migration `0014_osm_seen`.

- 2026-12-20 — OpenStreetMap credit under every address (place Details and share screen), linking to the licence page.

- 2026-12-17 — Map picker moves above the keyboard; search, recent and link rows show the full address (street, Sangkat, Khan, city, province) so same-name places are clear; pasted short links show their address.

- 2026-12-17 — Plus Codes like Grab (“J59F+GJ Kampot”) in stop search and Pick on map, decoded on the phone. Adding a place lists every match already there (similar name within 150 m or anything within 25 m) with **Use**, and **No, add mine** still adds it. Clear ✕ on search fields.

- 2026-12-17 — Places now keep a full address like Google: street, village, commune/Sangkat, district/Khan, city, province, postal code (OpenStreetMap, free). Shown on the share screen before saving and in place Details; migration `0013_address_parts`; `GET /places/address`. Checked: Royal Palace → Street 184, Sangkat Phsar Kandal Ti Pir, Khan Daun Penh, Phnom Penh 120206.

- 2026-12-17 — Fix: moving a trip to today (Wed 16–19) left it “Planning” and kept an empty Fri 1 day after its stops were removed. Status now follows the dates, and empty out-of-range days are hidden (server and phone).

- 2026-12-17 — Fix: the 18-kind picker wrapped to five rows and the “New place at the pin” panel covered the pin; it is now one sideways-scrolling row that brings the chosen kind into view.

- 2026-12-17 — Place kinds 7 → 18, Google Maps style (Restaurant, Café, Bar, Hotel, Temple, Landmark, Museum, Nature, Beach, Viewpoint, Activity, Market, Shop, Transport, Gas, ATM & bank, Health, Other) with Material/SF icons and colours; new `KindPicker`; migration `0012_more_categories`; points and pin radius per kind; smarter name guess.

- 2026-12-17 — Share links with no town (“Kep Beach”, Khmer names) are searched near the traveller's position (sent with the link). Google's place page was checked and not used: coordinates aren't in it and scraping is against Google's terms. Places nobody lists (e.g. Long Lina Guest House) still need the pin set.

- 2026-12-17 — Fix: a one-off missed Google redirect was remembered by the app, so re-sharing Monyda kept failing. Server retries the short link and answers 502 `link_unavailable` instead of a bare link; app retries once, keeps no failed answer, and shows **Try again**.

- 2026-12-17 — Fix: share links with only a name and street (most guesthouses) now find the exact spot by name near the town: our places → OpenStreetMap (Nominatim) → TomTom. Fallback pin is the town, not the province. Checked: Kampot View Boutique and The River Lodge land on their real pins.

- 2026-12-17 — Fix: Google Maps phone share links (no coordinates) now work: Plus Code decoded near the town for the exact spot, otherwise the town with a “Set the exact spot” step. Checked on the owner's two real links.

- 2026-12-17 — Proposed ADR-0014 (own places from OpenStreetMap, Grab-style) and planned CP13 step 6; waiting for the owner's go.

- 2026-12-17 — Places store full details (migration 0011: address, province, country, phone, website, hours, tags, link); place screen shows a Details card. New build installed with the Share → DokaTrip target for text and links.

- 2026-12-17 — Share a place from Google Maps into DokaTrip: auto-filled Add a place (pin, name, area, guessed kind), duplicate check, then add to a trip or see it on Explore. Add stop takes `placeId`. Needs the new native build (text share filter). Checked with a real short link: Monyda boutique → 10.61023, 104.17208.

- 2026-12-17 — Pick on map: choose how far to look around the pin (150 m–2 km), circle drawn on the map; names show from zoom 14.5.

- 2026-12-17 — Paste a Google Maps link or coordinates in the stop search or the map search to jump there and add the place (`readMapLink`, server `/places/link` for short links).

- 2026-12-17 — Map name labels: only when zoomed in, top 5, no overlaps.

- 2026-12-17 — Pick on map: search bar on the map, name labels on the dots, scrolling nearby list, nearby lookup debounced (0.7 s still + 120 m moved) to save requests.

- 2026-12-17 — Add stop: “Wrong spot? Adjust on map”. Explore shows saved DokaTrip places within 20 km (`/places/around`, database only).

- 2026-12-17 — New trip: world list of countries, provinces and cities (server `/destinations`, `country-state-city`), ticket card + narrow-down chips, same search for Starting from. Installed the DokaTrip build on the phone.

- 2026-12-17 — Pick on map redesign: smooth drag (finger moves only), nearby places load on their own, numbered on map and list, tap to preview on the map, then confirm **Add this stop**.

- 2026-12-17 — Search history: last 14 picked places per account on the phone, shown as Recent in the stop picker; saves search and details requests. Cleared on sign out.

- 2026-12-17 — Renamed the app to **DokaTrip** (display name, texts, docs). Scheme `tripwithdoka://`, slug and bundle id `com.tripwithdoka.app` kept so shared invite links and installs keep working. Distance from you with colours (picker, add stop, plan), new teardrop map pin with lift-and-drop. TomTom gives no place photos, so places keep the category look (Google has photos for later).

- 2026-12-17 — CP13 step 5: Pick on map (What's here? within 150 m) and traveller-added places (private → public after 2 trips use them, similar-name check, 3 reports hide, 10 a day per account). Migration `0010`.

- 2026-12-17 — Smart search area (owner rule): only the countries the trip touches (destination, start, where you are), nearest to you once you're at the destination.

- 2026-12-17 — Map labels: broken Khmer text fixed by showing one English/Latin name (bundled OpenFreeMap styles, `npm run map:styles`).

- 2026-12-17 — Stop picker (owner feedback): no more demo catalogue or category chips; it lists the trip's own places and search results only.

- 2026-12-17 — Add stop shows a small map with a pin at the picked place (owner request); new `PlaceMap` in `@/ui`.

- 2026-12-17 — Place search covers the destination's whole country, nearest first (owner request; 50 km was too tight: Angkor Wat was missing on a Kampot trip). Destinations carry an ISO country code.

- 2026-12-17 — Fix (owner report): place search centred on the planned stops, so a Kampot trip with Phnom Penh stops searched Phnom Penh (“bokor” → a pharmacy). It now centres on the destination city first (“bokor” → Phnum Bokor National Park).

- 2026-12-17 — TomTom search verified with the real key (Royal Palace, Kampot found; Kep Crab Market missing). Planned CP13 step 5, traveller-added places (owner request), to build after the phone check.

- 2026-12-17 — Place search provider: TomTom first (no card), Google later via `PLACES_PROVIDER`; ids tagged `tomtom:` so switching keeps old places. Google key gave 403 while the owner's billing activated.

- 2026-12-17 — CP13 step 4: Google Places search (owner choice: Google, inside the free limit). Server proxy + 30-day cache + daily caps (300 searches / 150 details); add-stop picker shows Google results below the trip's places. Owner must add `GOOGLE_PLACES_KEY` to `server/.env`.

- 2026-12-17 — CP13 steps 2–3: itinerary (days, stops, reorder, undo) on the API with migration `0008_stops`; live updates over Socket.IO so members see each other's changes. Invite QR code + **Scan QR code** on Join (owner request). New dev build for expo-camera.

- 2026-12-17 — Invite codes hardened (owner request: never guessable): 10 characters shown `KX7P2-MQ9RT`, per-account wrong-code limit, owner **Get a new code**. Local DB v18.

- 2026-12-17 — CP13 follow-ups (owner requests): deleting a trip removes everything linked to it, server and phone, after a clear confirmation (“Delete for everyone”, can’t be undone); invite codes are never reused (ledger table); traveler lists and avatar stacks show profile photos.

- 2026-12-17 — CP13 step 1: trips, members and invites on the Express API (Drizzle tables `trips`, `trip_members`, `days`; role checks; idempotent create; 90-day limit; invite code rate limit; 55 API tests). App uses it when the API is on and mirrors trips + members locally for screens not moved yet. Found and fixed: PostGIS was never created by migration `0000` (comment line); `0004` creates it. Trips: the floating **New trip** button hides while the open segment is empty, so there's only one button (user report).

- 2026-12-17 — CP12 done: owner confirmed on the Android phone — sign up, Make it yours (username + photo upload), app restart keeps the session, sign out and sign in again. Next: CP13 step 1, trips and members on the API.

- 2026-12-17 — CP12 profile setup: **Make it yours** after sign-up (illustrated map hero with a bottom blue fade, round photo with a person silhouette, live username check, ISSUED stamp). Usernames and profile photos on the API (private S3 bucket, sharp re-encode, signed links), demo mode too (local DB v17). Profile passport shows the photo (tap to change / remove) and @username; stamps sit on a "Visas" page. Fixed: photo upload failed as "Can't reach the server" (Expo `fetch` needs a real `File`); expired sessions now sign out; web preview sends cookies. Dev build rebuilt with `expo-network` and installed.

- 2026-12-17 — CP12 app: sign-in and sign-up talk to the Express API when `EXPO_PUBLIC_API_URL` is set (Better Auth Expo client, session in SecureStore); demo sign-in stays when it isn't. Clear messages for wrong password, taken email, rate limit and no connection. Password minimum is 8 characters (sign-up hint updated). `expo-network` added; needs a dev-build rebuild.
- 2026-12-17 — CP12 server: `server/` Express 5 API with Better Auth (email + password, argon2, sessions in Postgres, Expo plugin), Drizzle migrations (PostGIS, users / sessions / accounts / verifications), `/health`, `/health/ready`, `GET / PATCH /api/v1/me`, helmet, CORS allow-list, rate limits (sign-in / sign-up 10 per IP per 15 min), pino with request ids and redaction, `{ error, code }` errors, graceful shutdown, Dockerfile (non-root, compiled code only). 19 API tests on a real Postgres test DB. Port 4000. Next: connect the app.
- 2026-12-17 — Backend rules added to `CLAUDE.md` (owner's Express rules, tightened): routes / controllers / services / middleware / schemas folders, zod `.strict()` before handlers, membership 404s, argon2 via Better Auth, `/api/v1`, error shape `{ error, code }` with a status code table, `/health` + `/health/ready`, graceful shutdown, pino with request ids, access tests for every route.
- 2026-12-17 — Backend decision: Express API in `server/` instead of Supabase (ADR-0013 supersedes ADR-0001), chosen by the owner for flexibility. Built step by step (CP12 → CP15), locally in Docker first, then a managed Postgres in the Singapore region. Sign-in: email + password only at launch. Docs 03 / 08 / CP12 rewritten; CP13–CP17 and docs 04 / 05 / 06 / 09 / 10 carry a Supabase → Express mapping note until each is reached.
- 2026-12-17 — Trip stories above the Trips tabs while a trip is active: a gold "★ TOP" Featured story (destination's featured places, View place button), then members' photos from the last 24 h. NEW pill on unseen; viewed ones dim and move last until they expire. Full-screen viewer with per-slide 5 s timer bars, tap next / previous, hold to pause, swipe down to close. Passport gets a guilloche security pattern; Doka moved into the machine-readable strip so it no longer overlaps text. Local DB v16.
- 2026-12-17 — Corners tightened app-wide (radius sm 6 · md 10 · lg 14 · xl 18, was 10 / 16 / 24 / 32); pills unchanged. Profile passport gets Doka as a faint background watermark. New "Rewards · Coming soon" info pill on Profile points and the Points tab: tapping explains points will be exchangeable for rewards in a later release.
- 2026-12-17 — Profile redesigned as a travel passport: cream ID page (photo box, NAME / EMAIL / HOME CURRENCY, machine-readable zone), big lifetime points with check-ins and trips, and a Stamps section with a tilted ink stamp per trip (tap to open). `InkStamp` extracted from the past-trip ticket and shared.
- 2026-12-17 — Explore: more space under the featured postcards (bottom padding 16 → 32 px).
- 2026-12-17 — Explore redesigned in the travel-journal language of the Trips boarding passes: featured places are tilted cream postcards with a postage stamp (category icon) in the photo corner; Today's plan is a time-first itinerary on a dashed rail; Nearby is distance-first (big "187 m"); no cards around the lists. Check-in sheet keeps its primary **Check in**.
- 2026-12-17 — Explore cleanup: featured cards are larger editorial photo cards (220 × 260) with a "01 / 04" index, no gold border or "★ Featured" chip, no subtitle; location prompt is one compact row; Today's plan / Nearby use section labels; **Check in** buttons are soft; too-far hint reads "Get within 100 m to check in" instead of repeating the distance.
- 2026-12-17 — Budget categories: each row leads with its category icon inside a thin progress ring (blue, amber when close, red when over) instead of a plain label and bar; "10% used" / "$12 over" under the name, spent "of" plan on the right.
- 2026-12-17 — Plan map: tapping a stop pin no longer jumps straight to the stop page; it opens a bottom card (name, stop number and time, distance from you) with **Details** and **Navigate** (turn-by-turn from your current location), on the inline and full-screen map.
- 2026-12-17 — Trips page cards redesigned as boarding passes: active trip is a big pass (blue top with `PHN → KAM` route codes, tear notches, stub with day segments and actions); upcoming and past trips are horizontal tickets with an accent edge, destination code and a stub with a days-to-go countdown or a tilted "VISITED" stamp. Static, no animation.
- 2026-12-17 — Battery and polish pass. Location is now low-power by default (Balanced, 25 m / 15 s), precise only while Navigate is open, and off in the background (was high accuracy every 3 s all the time). Doka animates ~8 s then rests; map dot pulses 3 times; hidden tabs are frozen. Badges and levels removed everywhere (ADR-0012, local DB v14); Profile now shows person, lifetime points (check-ins, trips) and settings in plain sections (Appearance is a segmented control). Trips active card is a flat card (glass gradient, orbs and light sweep removed with `Glass` / `Shine`). Trip sections use underlined text tabs instead of a 5-pill control; header shows the status pill only when not in progress. `Card` is flat with a hairline border app-wide; `Section` moved to `@/ui`. Points and Split hero cards drop the mascot; check-in rows show time only.
- 2026-12-15 — Stop detail is now a normal pushed page ("Stop") instead of a form sheet, fixing the glitch when the sheet was dragged full screen or came back from Navigate. Redesigned: plain header (no card or tile), **Navigate** with a directions icon, Status and Details sections, shorter day chips ("Tue 15"), Save changes disabled until something changes. `Button` gains an optional `icon`. Phone preview back on the debug dev build (live reload) instead of rebuilding release APKs.
- 2026-12-15 — In-app navigation: **Navigate** on the Plan's next stop and in every stop sheet opens a full-screen turn-by-turn screen (MapLibre `NavMap` following you, OSRM steps → `instruction()`, re-route every ~100 m, ETA, Arrived when within the place radius, keep-awake). Budget page made minimal like Plan: "Left to spend" figure with one bar and an Edit link, flat category rows (no tiles, pills or icons; empty categories hidden), simpler By day chart; `formatMoney` gains `whole` (drops .00 on whole amounts).
- 2026-12-15 — Plan page redesign (minimal, professional): only the next stop shows Skip / Arrived in its own card strip; flat hairline cards, outlined number dots (next = blue, arrived = green check); no category tile or "Free"; notes line added; road travel time and distance between stops (OSRM legs, `toRoad`); compact "Starting from" row; List · Map text switch; calendar day strip with a today dot (Journey too); "Add photos" text button replaces the dashed chip. Web: theme reads the saved appearance (fixes a crash: `Appearance.setColorScheme` is missing on web).
- 2026-12-14 — Share receipt trip picker: each trip shows its dates under the place and a Now / Upcoming pill, so the right trip is easy to spot.
- 2026-12-14 — Share a receipt: always asks which trip after reading (in-progress first, then upcoming, with a hint for costs before you set off like gas or repairs); no more auto-open with one trip. Shared receipts default the expense date to today, not the upcoming trip's start.
- 2026-12-14 — Plan stop cards: money is a `ProgressBar` (spent / planned, blue → amber → red) with "spent / planned" beside it, instead of text only; free stops keep the text.
- 2026-12-14 — Smoother app: removed the 150–400 ms fake delay in every local repository (`latency`), local DB saves are async (`setItemAsync`) so they no longer freeze the UI; docs/08 Performance notes (test smoothness on a release build).
- 2026-12-14 — Profile → Appearance: System / Light / Dark chips; saved in the device-only `appearance` store and applied with `Appearance.setColorScheme` from the root layout (`src/lib/appearance.ts`). docs/07 Profile settings, docs/11 store + change log.
- 2026-12-14 — Share to app fixed on Android: `expo-share-intent` crashed reading the shared image (`CursorIndexOutOfBoundsException` in `getFileInfo`) — patched to read file info safely; the root layout now opens `/share` when a share arrives (`useOpenShare`), since Android shares are events, not links.
- 2026-12-14 — Maps moved from react-native-maps (Google key + billing on Android) to free MapLibre + OpenFreeMap tiles (ADR-0011, supersedes ADR-0003): `base.tsx` (style, coords, `Line`), MapLibre `Marker` views with `Pressable` taps, `Camera` fitBounds/easeTo; `RouteMap`, `JourneyMap`, `SpotMap` keep their props. Google key config removed.
- 2026-12-14 — First run of our own Android build: map screens crashed ("API key not found"); `app.config.ts` now reads `GOOGLE_MAPS_ANDROID_KEY` from `.env.local`. `Stack.Protected` redirects use route names (`(auth)/welcome`, `(app)/(tabs)`) instead of links, fixing the Expo Router deprecation warning.
- 2026-12-14 — Linked EAS project `@heyiamrado/trip-with-doka` (`owner`, `extra.eas.projectId` in `app.config.ts`).
- 2026-12-14 — Added `eas.json`: `development` (dev client, internal APK), `preview` (internal APK), `production` profiles.
- 2026-12-14 — Share a bank screenshot into the app → Add expense with receipt, amount, currency and payee prefilled (`expo-share-intent`, on-device `expo-text-extractor`, `readReceipt`, `/share`, ADR-0010); preview moves to a development build (`android:dev` / `ios:dev` / `start:dev`). New trip: "Starting from" is its own step with **Pick on the map** (centre-pin `SpotMap`).
- 2026-12-14 — New trip "Starting from" defaults to your current location (fills in when the GPS fix arrives, named by reverse geocoding), with a chip to ask permission or open Settings.
- 2026-12-14 — Plan page decluttered: two-line day tiles, one-line day summary, no time column (time joins the cost line), no category / status / check-in text (icon and dot say it), spend as "X of Y" text, round ✓ / ✕ buttons instead of "Made it?" chips, no long-press hint.
- 2026-12-14 — Plan map line follows roads via public OSRM (`features/routing`, `useRoad`, ADR-0009); falls back to the dashed straight line.
- 2026-12-14 — Plan map pins show visit state: arrived green ✓, skipped grey with struck name (`MapPoint.visit`).
- 2026-12-14 — Saving screen now reuses the sign-up "Doka is preparing" look via shared `Loader` (`Preparing` and `Busy` both use it). Plan map stop names clearer: bigger bold text in an outlined pill with shadow; web stand-in draws haloed names under the pins and shortens long ones.
- 2026-12-14 — Plan map stops show the place name in a pill under the number (`StopMarker`); shared `useDrawn` keeps custom markers redrawing for 600 ms on first paint.
- 2026-12-14 — Map pin taps go through the map (`onMarkerPress`) with a glide before opening; `MapButton` locate-me always visible, riding the Explore sheet; map padding follows the sheet. Plan route map shows your position, a locate button and full-screen expand (`RouteView`). New `Busy` loading card (running Doka, moving road, rotating text) for every mutation via `useIsSaving`; quiet mutations opt out. Reanimated "Dependencies…" warning fixed at the source: `patch-package` patches for `@gorhom/bottom-sheet`, `react-native-reorderable-list`, `react-native-zoom-toolkit` drop the dependency lists native ignores (`postinstall`); LogBox hide removed.
- 2026-12-14 — Explore map: pulsing "you are here" marker, teardrop category pins (gold for featured) anchored at the tip, tap a pin → place detail, pins only for the current city; GPS high accuracy (5 m). Silenced the known `@gorhom/bottom-sheet` 5.2.14 Reanimated "Dependencies…" warning (`LogBox.ignoreLogs`).
- 2026-12-14 — Fix: Explore kept showing "Open Settings" after turning location on; permission is re-read when the app becomes active.
- 2026-12-14 — Real foreground GPS (ADR-0008): `expo-location` watch → `usePosition` (teleport → walk → GPS); Explore "Use my location"; Featured and Nearby follow the city you are in; 5 Phnom Penh places (DB v13). Place detail: category and city on one line.
- 2026-12-14 — Trip "Starting from" (`Trip.origin`, DB v12): picked in New trip from your position or a city; Day 1 of the Plan shows the start card and a ⌂ start pin on the route map.
- 2026-12-14 — Explore: removed the "Explore Kampot" title and its hint from the sheet; it opens on Featured.
- 2026-12-14 — Explore: full-screen interactive map with a draggable bottom sheet (peek · 50 % · 92 %) holding Featured, Today's plan and Nearby.
- 2026-12-14 — Explore: map on top, then smaller featured cards (180 × 200), then Today's plan and Nearby; static maps use Android lite mode.
- 2026-12-14 — Fix: maps on Explore and place detail caught the swipe and blocked page scrolling; they are now static previews (`isStatic`).
- 2026-12-14 — Place detail: category and city on their own lines with icons under the blurb; stat icons (walk, range, points) via `Stat.icon`.
- 2026-12-14 — Place detail: full-width photo with parallax on scroll (stays full, pull-down stretch), Star button with count (`stars` table), "Moments from travelers" grid of public moments; photo viewer Public / Only trip toggle for your stop moments. DB v11.
- 2026-12-14 — Explore: minimal featured cards (photo, thin gold border, ★ Featured chip, name, kind · distance); tapping a card or row opens the new Place detail screen (full-bleed photo hero with credit, title sheet, points you could earn, plan days, check-ins here, map, Check in bar). `Place.image` + eight credited Wikimedia Commons photos.
- 2026-12-14 — Explore: featured cards are gold "golden tickets" (foil edge, navy card, gold shimmer, gold ribbon and Check in button); subtitle "Hand-picked highlights for your trip". New `gold` token, `Shine` (shared with the glass card) and `Button` variant `gold`.
- 2026-12-14 — Check-ins match the day's plan by place (stop marked Arrived). Unplanned check-ins offer "Add to today's plan at 15:00"; the new stop is arrived and tagged "Added from check-in". Featured places also listed in Nearby (any distance). 97 unit tests.
- 2026-12-14 — CP11: Points tab (hero, leaderboard, trip badges, check-in timeline), badge sheet with one-time celebration, Profile level + badges grid, Trip summary, Replay (Reanimated player, scrubber, speeds, photo pop-ups), Explore featured places first. Tested badges, levels, leaderboard, badge awarding. DB v10. 95 unit tests.
- 2026-12-14 — Demo: active trip is now Kampot, Cambodia (USD, riel expenses, 20 Kampot places, day 1 walk in town), local DB v9. Trips: active card is animated glass (gradient, drifting orbs, sheen, light sweep; static with Reduce Motion); swipe left / right between Upcoming, Active and Past.
- 2026-12-14 — CP10: check-in sheet (today's plan + nearby, one-line reasons), success moment (haptic, Doka cheer, `PointsBurst`, breakdown, trip total), Explore tab (map + quick check-in), Dev teleport, check-ins split live routes and mark stops arrived. Tested guard, points rules, check-in repository. DB v8. 88 unit tests.
- 2026-12-14 — CP09: `photos` table (v7) shared by journey and Plan moments; photo markers with clustering, grid and camera button in the journey sheet, leg detail (moving time, avg speed, photos, spend), full-screen viewer with `react-native-zoom-toolkit` (swipe, pinch, pull to close, caption, delete + Undo). Tested `legFor`, `clusterPhotos`, photo repository. 78 unit tests.
- 2026-12-14 — CP08: Journey tab (map + gorhom sheet, day strip, Start / Pause / Resume / End day, recording banner, stats, legs list), simulated walk with dotted pause gaps and reload resume, seeded finished Tokyo day with check-in flags, location rationale and denied screens. Tested session machine, `splitLegs`, journey repository, units. DB v6; new doc 11 Frontend data model.
- 2026-12-14 — KHR always shows `៛` (Android Intl printed `KHR`).
- 2026-12-14 — Fixes from phone check: toast crash ("Expected static flag was missing": the toast library called our renderer as a function) and the Plan day strip clipped on Android (strip could shrink).
- 2026-12-14 — Plan: stops ask "Made it?" (Arrived / Skipped), arrived stops share moment photos, drawn SVG place icons, spend shown as a bar + "¥12,600 / ¥4,000".
- 2026-12-14 — CP07: Budget tab (animated ring, state words + icons, categories with variance pills, by-day ghost bars, empty state), category expense list, edit budget modal (total, limits, planned extras, unallocated), stop pills on the Plan tab, optional stop link on expenses, Doka budget alerts once per threshold. Tested `computeBudget`; DB v4. 63 unit tests.
- 2026-12-14 — CP06: Split tab (summary, balances, feed by day, + Expense), add / edit expense modal (auto keypad, currency, category, paid by, Equal / Exact / % / Shares with live line, date, receipt via `expo-image-picker`), expense detail with delete + Undo, settle-up sheet with Mark paid and Doka cheer. Money repository with demo FX, tested split / balance / transfer helpers. Fixed section tabs losing `tripId`. Currency order USD → KHR. 58 unit tests.
- 2026-12-14 — CP05: `MoneyText` (compact / signed), `MoneyInput` with keypad sheet and `CurrencySheet` (search, recent), `CategoryChips` + six chunky `CategoryIcon`s, money section in the dev gallery. `src/domain/amount-entry.ts` keypad logic; `formatMoney` pins digits, KHR = 0 digits. Money types in `src/features/money`; Tokyo seed gains expenses, shares, a settlement and budget rows (DB v3). Shared `kvStorage`; persisted recent currencies. Category keys aligned to food / transport / stay / tickets / shopping / other. 45 unit tests.
- 2026-12-14 — CP04: Plan tab (day strip, timeline with numbered rail, drag to reorder, list / map toggle, Doka empty day), Add stop modal (city search, category chips, stop form), Stop sheet (edit, move day, remove with Undo toast). `RouteMap` adapter (`react-native-maps`, SVG on web), `toast` / `Toaster`, `DateField` time mode. Itinerary repository: places, add / update / move / remove / restore / reorder with `fractional-indexing`; 60 demo places in Tokyo, Paris, Bali (+ Paris stops); local DB schema v2 reseeds. Dropped `sonner-native` (startup crash with the worklets plugin). 34 unit tests.
- 2026-12-14 — CP03: Trips home (segments, active hero card, compact cards, FAB, skeleton / empty / error), 5-step New trip modal, trip header in the sections bar, trip settings (info, status, invite with copy/share, members & roles, add guest, delete), `/join` + `/join/<code>`, dev "Preview as viewer". Trip repository gained create / update / status / remove / join / guests / roles; seed adds a joinable Seoul trip (code SEOUL1). New `Pill`, `DateField`, `src/domain/money.ts` (format / parse minor units), `src/lib/dates.ts` (date-fns). Fixes: `ListRow` no longer wraps content in a disabled Pressable (child controls were disabled), Doka gradient ids are unique, segment labels shrink to fit. Tab bar animation simplified to one consistent 250 ms fade + grow (user request). 25 unit tests.
- 2026-12-14 — Preparing screen after sign in / register (prefetch profile + trips, min 1.6 s); backpack is a `hasPack` prop: on for sign in, off for register.
- 2026-12-14 — Auth switch: Doka runs across with a backpack (`run` pose, stepping feet, `facing`); back button falls back to `/welcome`; `Stack.Protected` redirects to `/welcome` and `/`.
- 2026-12-14 — Sign in / register designed: one screen with in-place mode switch, Doka on the sheet edge with a pose pop and a new `shy` pose for password focus; `TextField` gains icon, password toggle and hint. Type scale is now per platform (Apple HIG on iOS, Material 3 on Android) after the user found text too big. `metro.config.js` adds `wasm` assets so the web build works with `expo-sqlite`.
- 2026-12-14 — Phase A re-scoped to UI/UX only (ADR-0007): CP03–CP11 rewritten around screens and flows on demo data; domain engines, GPS, media processing and rules moved to CP13–CP16. CP05 is now Money UI, CP08 Journey map.
- 2026-12-14 — CP02: zustand store in `src/lib/local-db` persisted to `expo-sqlite/kv-store`, seed with relative dates (Tokyo is always active: yesterday + 4 days, 12 real stops; Paris in 60 days; Bali 90 days ago). Repositories: auth, profiles, trips, itinerary, picked in `src/lib/repositories.ts`. `AppError` codes. TanStack Query provider, `authKeys` and `tripKeys`. Mock auth with the session in `expo-secure-store`, auth gate via `Stack.Protected`, splash held until the session loads. Sign-in and sign-up forms use react-hook-form + zod with a new `TextField`. Profile tab has home currency, links, reset and sign out. Tables for finance, journey and points are added in their own checkpoints (YAGNI). 15 unit tests.
- 2026-12-14 — Docs drafted (planning → design → system design → build plan).
- 2026-12-14 — Plan reordered to frontend first (ADR-0006).
- 2026-12-14 — Mascot Doka (baby dragon, replaced first draft Pino) + blue palette added (doc 07, `assets/mascot/`, app icon/splash); clean-code and naming rules added (doc 08, CLAUDE.md).
- 2026-12-14 — CP01 follow-up: Doka is now animated (`src/ui/doka`, react-native-svg layers + Reanimated: breathe, blink, tail sway, wing flaps, pose moves; respects Reduce Motion). Native tab bar replaced by a floating pill `TabBar` with custom chunky icons (user choice). Layer composition verified per pose via web render.
- 2026-12-14 — CP01: theme tokens + `useTheme`, 14 primitives in `src/ui` (import from `@/ui`), designed welcome screen, every route from doc 07 as a placeholder with links, NativeTabs (Trips/Explore/Profile), trip sections as top JS tabs with a SegmentedControl bar, native form sheets, dev gallery. Typecheck, lint, typed routes, web static render of all routes, iOS/Android bundles pass. Dropped `Sheet` (native formSheet) and deferred `MoneyText`/`MoneyInput` to CP05.
- 2026-12-14 — App renamed to TripWithDoka (name, slug, scheme `tripwithdoka://`, bundle id `com.tripwithdoka.app`).
- 2026-12-14 — CP00: Expo SDK 58 scaffold, routes in `src/app/`, `app.config.ts`, folder skeleton, Jest + ESLint + Prettier, `env.ts` (zod), `newId()` via `expo-crypto` `randomUUID`. typecheck / lint / tests / expo-doctor (20/20) / iOS + Android bundle export all pass. TS 6 needs `types: ["jest","node"]` in tsconfig.
