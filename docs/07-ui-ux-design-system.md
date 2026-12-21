# 07 — UI/UX & Design System

## Design principles

1. **One-thumb travel** — primary actions (add expense, check in, camera) reachable at the bottom.
2. **Glanceable money** — every money number shows expected vs actual with a progress bar and colour state.
3. **The map is the memory** — the journey tab is a full-bleed map, everything else floats over it in sheets.
4. **Reward without noise** — check-in success is one satisfying moment (haptic + animated points), not confetti everywhere.
5. **Native feel** — native stacks/tabs, system sheets, platform fonts; no web-looking UI.

## Navigation map (Expo Router, routes in `src/app/`)

```
src/app/
├─ _layout.tsx                      Root Stack: theme, header style, modal/sheet presentation for every route below
├─ (auth)/
│  ├─ welcome.tsx
│  ├─ sign-in.tsx
│  └─ sign-up.tsx
├─ (app)/
│  ├─ (tabs)/
│  │  ├─ _layout.tsx                JS tabs + custom floating pill `TabBar`: Trips · Explore · Profile
│  │  ├─ index.tsx                  My trips (upcoming / active / past)
│  │  ├─ explore.tsx                Nearby places + quick check-in (active trip)
│  │  └─ profile.tsx                Profile, lifetime points, settings
│  ├─ trip/new.tsx                  Create trip wizard (modal)
│  ├─ trip/[tripId]/
│  │  ├─ (sections)/
│  │  │  ├─ _layout.tsx             JS tabs with the bar on top, rendered as underlined `SectionTabs` (no swipe, so the map can pan); hidden sections are frozen
│  │  │  ├─ plan.tsx                Days + stops list, map toggle
│  │  │  ├─ budget.tsx              Expected vs actual dashboard
│  │  │  ├─ split.tsx               Balances, settle up, expense list
│  │  │  ├─ journey.tsx             Full map, day picker, legs, photos, record controls
│  │  │  └─ points.tsx              Leaderboard, my check-ins
│  │  ├─ settings.tsx               Trip info, members, invite, status, delete
│  │  ├─ stop/[stopId].tsx          Stop page (pushed card)
│  │  ├─ navigate/[stopId].tsx      Turn-by-turn to a stop (full screen)
│  │  ├─ stop/new.tsx               Place search → add stop (modal)
│  │  ├─ expense/new.tsx            Add / edit expense (modal, ?expenseId= to edit)
│  │  ├─ expense/[expenseId].tsx    Expense detail / edit
│  │  ├─ settle.tsx                 Settle-up suggestions (form sheet)
│  │  ├─ leg/[legId].tsx            Leg detail: stats + photos (form sheet)
│  │  ├─ photo/[photoId].tsx        Photo viewer (modal)
│  │  ├─ check-in.tsx               Check-in flow (form sheet)
│  │  └─ replay.tsx                 Journey replay (modal)
│  ├─ sync-issues.tsx               Failed outbox items (form sheet): a card per change (“Expense · Crab dinner”, “Deleted expense”, “Payment”), the trip name, the server's reason in red, **Try again** (secondary) and **Discard** (ghost; the trip's money reloads from the server). Empty: Doka cheer, “All synced”.
│  └─ dev/gallery.tsx               Component gallery (dev builds only, linked from Profile)
└─ join/[code].tsx                  Deep link: join trip
```

Groups `(auth)` and `(app)` have no layout of their own: every route is a screen of the root Stack, so back buttons and sheets behave the same everywhere. Tab screens show their own large title (`Screen title`); stack screens use the native header.

## Key screens (wireframe notes)

### My trips
- **Stories** (only while a trip is active, above the Upcoming / Active / Past tabs; `src/screens/trips/stories.tsx`): a horizontal scroll of 72 px round photo bubbles (photo centred inside the ring).
  - **Featured** (first): the destination's featured places (same as Explore postcards), gold ring and a gold "★ TOP" pill, labelled with the city.
  - **Members**: one bubble per member with trip photos from the last 24 hours ("You" first); a story expires 24 h after the photo was taken.
  - **New**: 3 px ring (gold for featured, primary otherwise), bold name, a "NEW" pill over the ring's bottom edge.
  - **Viewed**: thin border-colour ring, photo dimmed to 55 %, muted name, no badge; viewed bubbles move to the end of the row until they expire. Viewed state is per session (`useSeen`, in memory).
- **Story viewer** (`/trip/[tripId]/story/[id]`, transparent modal, fade; `src/screens/story`): full-screen photo on near-black; a timer bar per slide at the top (white fill, linear 5 s each), avatar (gold ★ coin for Featured), name, time since the photo (or the city for Featured); caption at the bottom over a soft gradient, and on featured slides the place name large with a gold **View place** button. Tap the right two-thirds for next, the left third for previous; it runs on into the next story and closes after the last. Hold to pause. **Swipe down to close**: the story follows your finger, shrinks and rounds its corners over the Trips screen; past 120 px (or a quick flick) it closes, otherwise it springs back and resumes.
- Large title with a "Join with code" icon button, segmented: Upcoming / Active / Past (opens on Active when a trip is running). Title and segments stay fixed; the three lists are side-by-side pages (horizontal `ScrollView` with `pagingEnabled`), so swiping left / right switches the segment and tapping a segment slides to its page. Each page scrolls on its own.
- Cards are boarding passes (static shapes, no gradient or animation; tear notches cut in the page colour, dashes drawn as small views so they render on Android). Shared pieces in `src/screens/trips/ticket.tsx` (`Tear`, `Dashes`); 3-letter codes from `codeOf` and per-trip accent from `colorFor` (`legColors`) in `stamp.tsx`.
- Active trip: big pass. Top in solid primary: "NOW TRAVELLING" and "DAY 2 / 5" (spaced caps), route codes in 44 pt heavy type `PHN - - - → KAM` with the city names under them (only the destination code when the trip has no starting point). A horizontal tear, then the surface stub: trip name and avatars, one segment per day (past and today filled primary), dates and "3 days left" / "Last day", **Check in** and **Expense** (plus icon).
- Upcoming / past: horizontal ticket. A 4 px accent edge, the destination code in the accent colour (28 pt heavy), name, "Paris, France · Feb 15 – 20, 2027", avatars; a vertical tear; the stub shows a countdown ("60" in the accent colour, "days to go", or "Today") for upcoming trips and a round ink stamp tilted −14° ("VISITED" / "SEP 2026") for past ones.
- Extended FAB "New trip" above the tab bar, hidden while the open segment is empty (its Doka empty state already has **Plan a trip**, so there is one button, not two). Skeletons while loading, Doka empty state per segment, retry on error.

### New trip (modal)
- **Where to?** (owner request, 2026-12-17): field “Country, province or city” (search icon). Empty: **Popular right now** — a 2-column grid of tiles (flag, city, country). Typing: result rows from the whole world (flag in a round badge, name, “Kampot, Cambodia” / “Explore all of Cambodia”, outlined kind tag: **Country** blue, **Province** green, **City** amber). Picking one turns the field into a blue **ticket** card: tilted white flag stamp, “YOU’RE GOING TO”, the name, “Province in Cambodia · pays in USD”, ✕ to change. Under the ticket, **Narrow it down**: a country lists its provinces as chips, a province its towns, a city the other towns of its province (first 12 + “+N more”). The trip currency follows the pick when the app supports it.
- **Starting from** uses the same world search: typing lists matching places under the chips; empty shows 📍 here, 🗺️ map and 5 popular cities with flags.
- Five steps with a progress bar and a Doka pose each: Where (destination field + popular destination chips, sets currency) → When (start / end `DateField`, day count) → Money (currency chips, optional budget) → Who (add guests by name) → Review (trip name, tappable summary rows). Footer Back / Next, Next disabled until the step is valid; content slides in the direction of travel. Create opens the new trip.

### Trip header & settings
- Trip screen title is the trip name; above the section tabs: destination, dates (plus a status pill only when the trip is not in progress), member avatars (tap → settings).
- Sync pill (CP14) after the dates, only when there is something to say, one at a time: **“n not synced”** (danger, tap → Sync issues), **“Offline · n to send”** or **“Offline”** (warning), **“Syncing n”** (primary). Nothing when all is sent; there is no separate offline banner.
- Section tabs: Plan · Budget · Split · Journey · Points as plain text tabs of equal width over a hairline; the active one is semibold with a 2 px primary underline. Five labels fit on one line, unlike the old pill control.
- Settings: editable info (name, destination, dates, currency, budget, Save), status with the next action (Start / Complete / Archive / Restore), invite card (big code, Copy, Share), travelers with their profile photo (initials when none) and role pills (owner can toggle viewer / editor or remove), add guest, **Delete trip** (owner only). Delete always asks first: “Delete “Kampot by the river”?” / “This permanently deletes the plan, expenses, budget, photos, check-ins and travelers for everyone in the trip. It can’t be undone.” with **Cancel** and a red **Delete for everyone**; afterwards back to Trips and a “… deleted” toast. No undo. Viewers see read-only rows and no actions.

### Join trip
- `/join` and `/join/<code>`: code field with Paste (accepts `KX7P2-MQ9RT`, `kx7p2mq9rt`, spaces; shows the dash as you type), live trip preview once all 10 characters are in (stamp, dates, avatars), Join / Open trip / Sign in to join.
- `/join` also has **Scan QR code**: a full-screen camera (`/join/scan`, expo-camera) with a white rounded frame, “Point at the trip’s QR code” and a close button; it reads the invite link or a bare code and opens `/join/<code>`. Without camera permission it shows Doka with **Allow camera** (or **Open Settings**) and **Type the code instead**.
- Invite card (trip settings): a QR code of the invite link (176 px, navy on white) above the code in two groups of five (`KX7P2-MQ9RT`, shrinks to fit one line), **Copy code**, **Share invite**; for the owner a ghost **Get a new code** that asks first (“The current code and link stop working. Friends who haven’t joined yet need the new one.”).

### Add stop → place picker
- Field “Find a place” / “Search any place”. With nothing typed the list shows only places already in this trip (with “Planned on day N”); the demo catalogue is not listed. From 2 typed letters (350 ms pause) a **Places** (or **More places**, under matching trip places) section lists search results with name + address and a caption naming the source: TomTom, Google, or “demo places” in demo mode (the demo catalogue is searched only when there is no server). Tapping one shows a spinner on that row, then opens the stop form. Empty list hint: “Type a name, like “Kep Crab Market”.” Errors (daily cap, offline, not set up) show as one muted line. Search area (`searchArea`, owner rule): results are limited to every country the trip touches (the destination, the trip's start, and where you are now, read with the phone's geocoder), so a Kampot trip planned in Cambodia searches Cambodia only and one planned from Bangkok searches Thailand + Cambodia. Nearest first from where you are when you're within ~100 km of the destination, else from the destination city, else the planned stops, else the start. No country known → no limit.

- After picking a place: name + “Category · City” with **Change**, then a 180 px rounded map (still: no drag or zoom, so the form scrolls freely) centred on the place at street zoom with a blue pin showing its category icon, then the stop form.

- Search history (owner request): with nothing typed, a **Recent** section (up to 14 places you picked, newest first, distance tag, ghost **Clear**) sits under the trip's places. While typing, matching recent places show first, instantly, then search results without repeating them. Picking from Recent costs no API request.
- Under the search field: secondary small **Pick on map**. After results (from 2 typed letters) a last row **Add “typed” as a new place**, “Can’t find it? Put it on the map for everyone”. Traveller places in results read “City · Added by travellers”, and the caption names the provider only for provider rows.
- Pick on map (full-screen modal, same look as the trip start picker): drag the map under a fixed blue map-pin; close top left; bottom card “Move the map to put the pin on the place · City”. **What’s here?** lists up to 4 places within 150 m (“35 m away”), tap one to use it; moving the map clears the list. Ghost **Add a new place here** switches the card to: Name field, category chips, **Save place** (needs a name and a category), ghost **Back**. Opened from “Add “X” as a new place” it starts on that form with the name filled. Saving first checks DokaTrip for a similar name within 150 m or any place within 25 m; matches show in an **Already in DokaTrip?** box under the form (tile, name, “Hotel · 12 m away”, **Use**), tapping one uses it, and the button turns into **No, add mine**; editing the name (or the share pin) clears the box. Saved → toast “X added to the map” and the stop form opens.
- Place screen, traveller places only: card “Added by travellers / Something wrong with this place?” with reason chips (Wrong spot, Closed, Not a real place, Duplicate) and **Report**; after sending, “Thanks, we’ll take a look. Places with several reports are hidden.”

### Distance from you (owner request)
- `DistanceTag`: a coloured 8 px dot + bold caption “350 m” / “4.2 km” (tabular figures). Green (`success`) up to 1 km (walkable), amber (`warning`) up to 15 km (a ride away), grey (`textMuted`) beyond. Spoken: “350 m from you, nearby”.
- Measured from your live position (the app-wide GPS watch: every 25 m / 15 s while open) and updates as you move; hidden while the position is unknown.
- Shown on: place picker rows (trip places and search results that come with a position: TomTom and traveller places; Google suggestions have none), the picked place's header line on Add stop and Stop detail, and each not-yet-visited stop card in the plan, under its time.

### Map pin
- `PlacePin` (2026-12-21, owner: “like Grab”): flat, sharp teardrop — the same shape as the logo's pin — in the place's **category colour** (`tint`, from the kinds table: orange food, pink stay, green nature…; brand blue when unknown, gold when featured without a kind), white 2.5 px outline, white category icon in the head, soft oval ground shadow. No sheen or gloss. A new place being dropped (pick on map, share a place before a kind is picked) is brand blue with the white **logo mark** (`LogoMark`, `src/ui/logo-mark.tsx`) in the head. Sizes 34 × 44 (42 × 55 featured).
- Pick on map / trip start (`SpotMap`): while the map moves the pin lifts 14 px and its shadow shrinks; when it stops the pin drops back with a spring bounce and a light haptic.

### Add stop: adjust the spot
- Under the picked place's map: ghost small **Wrong spot? Adjust on map** (map icon). Opens Pick on map centred on that place; pick a nearby place or add a new one there, and it replaces the picked place.

### Explore: saved places
- The Explore map and its Nearby list also show places saved in DokaTrip within 20 km of you (provider places someone picked, and traveller places you're allowed to see), not only the trip's city. Loaded from our database only (no TomTom call), refreshed when you move ~1 km, kept on the phone.

### Pick on map: search size (owner request)
- Bottom card title “Places within 150 m”; under it chips **150 m · 500 m · 1 km · 2 km** (default 150 m). Picking a size zooms the map to fit (16.5 / 15 / 14 / 13) and looks again at the same spot; up to 10 places in the scrolling list.
- The searched area is drawn on the map as a light blue circle with a dashed edge (`@turf/circle`), centred where the last lookup happened.
- Each size is its own cached request; the 0.7 s / 120 m rule still applies to dragging.

### Links without coordinates (fix, 2026-12-17)
- Links shared from the Google Maps phone app open to `…/maps/place/<Plus Code> <name>, <town>/…` or `…/maps/place/<name>, <street>, <town>/…`, with no coordinates. The server reads that part: a Plus Code (“J56C+5R7”) is decoded next to the town (`open-location-code`, town from the world list) → exact spot; a name + address only → looked up by name near the town (our places, then OpenStreetMap, then TomTom), exact when a matching name is found, else the town's centre marked not exact. Pasted full place links go the same way without any fetch.
- Add a place, when not exact: a soft blue notice “Google didn’t share the exact spot, so the pin is on Kampot. Put it on the place before saving.” and a primary **Set the exact spot** (full-screen map, “Use this spot”); **Add to DokaTrip** stays off until the pin is set. When exact: caption “From Google Maps · lat, lng” (or “Pin set by you”) and a ghost **Adjust the pin**. The address from the link fills `address`.
- Address parts always end with a small muted credit “Address © OpenStreetMap contributors” (taps open openstreetmap.org/copyright), as the ODbL licence asks; the maps keep MapLibre's ⓘ credit.
- Share a place: under Area, an **Address** block lists the same parts for the pin (“Finding the street, district and postal code…” while loading, “No street details for this spot yet” when OpenStreetMap has none); hidden until the exact spot is set; saved with the place.
- Couldn’t read: Doka oops “Google Maps may be slow to answer. Try again, or share the place once more.” with a **Try again** button; the app retries once by itself and never remembers a failed answer.
- Plus Codes like Grab: typing or pasting “J59F+GJ Kampot” in stop search or Pick on map finds the spot on the phone (`open-location-code`, no request): a short code is placed next to the named town from the destinations list, or next to you when no town is given; a full code (“7P26J59F+GJ”) works anywhere. Row: “J59F+GJ”, “Plus Code in Kampot · lat, lng”.
- Pick on map stays above the keyboard (`KeyboardAvoidingView`, padding), so the Name box of “New place at the pin” is never hidden while typing.
- Search results tag their source in the detail line: “… · OpenStreetMap”, “… · Added by travellers”; the section caption names the provider (“results from TomTom”) only when provider rows are shown. Profile ends with a small centred **Data sources** line, then a second line “Rates By Exchange Rate API” (opens exchangerate-api.com, their required credit) (“Map and places © OpenStreetMap contributors · More places from TomTom and DokaTrip travellers”, taps open the OpenStreetMap licence).
- Place rows say where a place is, so places with the same name can be told apart: search results from DokaTrip show “Street, Sangkat, Khan, City, Province” (`whereOf` on the server, repeats removed), Recent rows “Kind · Street, …” (`placeLine`), up to two lines. A pasted Google Maps short link (in stop search or map search) shows the place's name and address from the opened link instead of only coordinates.
- Search fields (stop search, trip destination and start search, map search) show a clear ✕ once something is typed (`TextField clearable`).
- Stop search paste row for a town-only spot: “From your map link · near Kampot, you’ll set the pin”.

### Place details
- Place screen: a **Details** card under the title facts, only when there is something to show: the address parts first (Street, Village, Commune · Sangkat, District · Khan, City, Province, Postal code; label column on the left, empty parts left out), then Address, Phone (tap to call), Website (tap to open), Opening hours (one line per day), Google Maps (“Open the original pin”, for shared or pasted places). Rows without data are left out; tappable values are blue.

### Share a place from Google Maps (owner request)
- DokaTrip is in the system Share sheet for text and links (Android `text/*`, iOS web URL / text), next to receipt images. Sharing a place from Google Maps (“Monyda boutique\nhttps://maps.app.goo.gl/…”) opens **Add a place**; a shared image still opens **Add receipt**.
- Add a place fills only what it can get, nothing invented: the exact pin from the link (`!3d…!4d…`), the name from the link or the shared text's first line, the **Area** from reverse geocoding, and the **Kind** from clear words in the name (`guessCategory`: “Market” → Shopping, “Café” → Food, “National Park” → Nature, “Wat” → Landmark…; unclear names like “Monyda boutique” stay unpicked). Caption “Kind · our best guess, change it if it’s wrong” when guessed.
- Layout: static map with the pin, “From Google Maps · lat, lng”, Name, Area, Kind chips, primary **Add to DokaTrip** (needs a name and a kind). Saving first checks DokaTrip for a similar name within 150 m or any place within 25 m; matches show in an **Already in DokaTrip?** box under the form (tile, name, “Hotel · 12 m away”, **Use**), tapping one uses it, and the button turns into **No, add mine**; editing the name (or the share pin) clears the box.
- Done state: “✓ {name} is on the map · You can find it on Explore and in stop search”, the map, **Add it to a trip as a stop?** (current and upcoming trips; tapping opens Add stop with the place already chosen), secondary **Show on Explore**, ghost **Done**.
- Loading: Doka loader “Opening the map link…”. Unreadable: Doka oops “Couldn’t read that place” with how to share.

### Paste a map link (owner request)
- Both the stop search (“Search, or paste a Google Maps link”) and the map's search bar (“Search or paste a map link”) understand a pasted Google Maps place link, a view link (`@lat,lng`), a `?q=lat,lng` link, plain coordinates “10.4833, 104.3167”, and short share links (`maps.app.goo.gl/…`, opened by the server). A link never runs a paid place search.
- Stop search: one row, the place name from the link (or “Spot from your map link”), “From your map link · lat, lng”, distance from you. Tapping opens Pick on map at that spot: with a name it goes straight to the new-place form with the name filled in (the similar-name check still runs on save); without a name it shows what's around the pin.
- Map search bar: the same row in the drop panel; tapping glides the map there (zoom 17) and, with a name, opens the new-place form.
- A link we can't read shows how to copy one: Google Maps → Share → copy link, or paste coordinates.

### Pick on map (round 2, owner request)
- Top bar: round close button + pill search field “Search a place” (✕ clears). Typing (2+ letters, 350 ms debounce, same session token and trip area as the picker) drops a scrolling result panel (max 320 px) under the bar: pin icon, name, address, distance from the pin. Tapping one closes the keyboard and shows it on the map for **Add this stop** (Google results without a position open straight away).
- Names on the map: a white name pill beside a dot (max 150 px, one line), only when zoomed in to 14.5 or closer, only for the 5 nearest places, and never two overlapping: going nearest first, a name is skipped if its pill would land within 160 × 26 px of one already shown (`labelled`). Dots always show their number. The chosen place always shows a dark name pill above the big pin.
- Nearby list holds up to 8 places in a scrolling area (max 248 px) inside the bottom card.
- Request saving: the lookup waits until the map has been still for 0.7 s, then only asks again when the pin is more than 120 m from the last lookup (`nextLookup`). Results are cached per ~11 m spot for 5 minutes.

### Pick on map (redesign, owner request)
- `PickMap`: the centre pin lifts while you drag and drops when you let go; only finger moves count (camera animations don't), so the list doesn't reload while the map glides.
- When the map stops, places around the pin load by themselves (pin snapped to ~11 m so small nudges reuse the cache; the old list stays until the new one arrives, with a small spinner). No “What’s here?” button.
- Bottom card, three states:
  - **Browse**: “Places around the pin”, “Drag the map to look around {city}”, up to 5 rows with a numbered blue badge, the distance from the pin and a chevron; the same numbers sit on the map as blue dots. One secondary button “It’s not listed — add it here”.
  - **Confirm** (tap a row or a dot): the map glides to the place and the big pin moves onto it; card shows the name (title), address, the distance-from-you tag, primary **Add this stop** and ghost **Not this one**. Dragging the map returns to Browse.
  - **New place**: name, category chips, **Cancel** + **Save place** side by side.

### Trip → Plan
- Live: while a trip is open, a change by another member (plan, members, trip details) refreshes it within a moment, with no banner. After a reconnect the whole trip refreshes.
- Professional and quiet: one primary action on screen at a time, flat cards, few icons, no filler text.
- Day strip (shared with Journey): calendar style, weekday small ("Tue") over the date large ("15"); only the selected day is filled; a 4 px dot under the date marks today. "Day 2" and the stop count are in the accessibility label only. Opens on today during a trip, else day 1.
- Day bar: one muted line "3 stops · ¥9,000 planned" and a **List · Map** segmented switch (text, no icons).
- Timeline rail: 26 px dots on a dashed line. Upcoming stop = outlined number; the **next** stop = filled blue; arrived = filled green check; skipped = faint outline, struck name, dimmed card.
- Stop card: flat surface with a hairline border (blue border on the next stop), no shadow except while dragging. Content: place name (up to 2 lines) with the time at the right; one muted line of notes when there are notes (or a pin + "Added from a check-in"); a money bar when the stop has a planned cost: `ProgressBar` of spent / planned (blue, amber from 80 %, red when over) with "¥1,200 / ¥3,800" beside it (red when over). No planned cost: the spent amount as text, else nothing. No category tile.
- Actions live in their own strip under a hairline at the bottom of the card:
  - Only the next unanswered stop on today or a past day shows **Skip** (ghost), **Navigate** (soft, directions icon) and **Arrived** (primary). Toast ("You made it to …", Doka `cheer`) with Undo.
  - Arrived stops show their photos with a "+" tile, or a quiet "Add photos" text button.
- Between stops: travel by road, "8 min · 3.1 km" with a small car icon, from the same OSRM route as the map (ADR-0009). Day 1 starts with a "Starting from Phnom Penh" row (home dot) and its leg to the first stop.
- Tap a card opens the stop page; long press (250 ms, haptic) drags to reorder (`react-native-reorderable-list`, optimistic).
- Footer: "Add stop". Empty day: Doka `explore` "Day 3 is wide open" + Add stop. Viewers see no add / drag / actions.
- Map (`RouteMap` adapter in `src/ui/map`, MapLibre + OpenFreeMap tiles, ADR-0011): numbered pins, dashed line in stop order, fits the day; web falls back to an SVG sketch of the same route.
- Tap a stop pin on the map (inline or full screen): a floating card at the bottom with the place name, "Stop 2 · 11:00 · 1.2 km away" (straight-line distance from your current position, when known), a close button, **Details** (soft, opens the stop page) and **Navigate** (primary, directions icon, opens turn-by-turn from where you are now). Tapping another pin swaps the card; the start pin shows nothing.

### Add stop (modal)
- Step 1: "Places in Kampot" search (accent-insensitive) + category chips, rows with category tile and "Planned on day 2" when already used. Cities without demo places show a Doka empty state.
- Step 2: place card with Change, then the stop form: day chips, time (native time picker), expected cost in trip currency, notes. New stops default to two hours after the day's last stop. Add → closes with a toast "Ghibli Museum added to day 5".

### Stop page
- Stop page (a normal pushed page titled "Stop", not a sheet, since the sheet glitched when dragged to full height and when returning from Navigate): place name (title) and "Food · Kampot"; **Navigate** (primary, with a directions icon); **Status** section: Planned / Arrived / Skipped segmented control, the check-in note, and the moment photos when arrived; **Details** section: day chips ("Tue 15"), time, expected cost, notes, and **Save changes**, which stays disabled until something changes (changing the day moves the stop to the end of that day); **Remove stop**. Remove goes back and shows a toast with **Undo** that restores the stop in place. Viewers get the same layout with read-only rows.

### Toasts
- `toast(message, { action, isError })` from `@/ui` (`react-native-toast-message` with our own look): dark pill at the bottom, optional action in sky blue, 4 s.

### Navigate to a stop (`trip/[tripId]/navigate/[stopId]`)
- Opens from **Navigate** on the Plan's next stop or on any stop page (viewers too). Full-screen, no header; the screen stays awake (`expo-keep-awake`).
- Map (`NavMap`, MapLibre): follows you at street zoom with the road route (6 px blue on a white casing) and the destination as the large place pin (`PlacePin`, featured size) with the place's category icon in its category colour, so the end of the route reads as the place (since 2026-12-21; was a plain dot); pan to look around, **Follow me** brings the camera back.
- Top card (blue): turn icon, distance to the next turn ("200 m") and the instruction ("Turn left onto Street 1", "Take exit 2 at the roundabout", "Arrive at Epic Arts Café"). Built from OSRM steps (ADR-0009); the route is re-asked whenever you move about 100 m, keeping the old one on screen meanwhile.
- Bottom panel: place name; "8 min · 3.1 km · arrive 11:42"; **End**. Within the place radius (at least 50 m) the top card says "You're at …" and **Arrived** marks the stop arrived, toasts and closes.
- No position: "Finding you…" / "Location is off" with **Use my location** or **Open Settings**. Offline / no route: "Can't load directions" + **Try again**.

### Trip → Budget
- Same quiet language as Plan: flat hairline cards, no icons, whole amounts drop ".00" (`formatMoney(…, { whole: true })`).
- Summary card: "Left to spend" (or "Over budget" in red, or "Spent" with no limit or plan) with a quiet **Edit** link at the top right; the amount large (display); one `ProgressBar` (blue, amber from 80 %, red when over); "¥296 of ¥1,500" (+ " planned" when there is no limit) on the left and "¥301 a day · 4 days left" on the right during the trip.
- Categories card: one row per category that has a limit, plan or spending (empty ones are hidden). Each row: a 44 px `CategoryRing` (the two-tone category icon inside a thin 3 px ring that fills with the share spent: primary, amber when close, red when over; just the track when there is no plan), the label with "10% used" / "$12 over" (red) / "Not planned" under it, and on the right the spent amount (headline) over "of $350". The ring replaces the bar. Tap → category detail.
- By day: "By day" title with the Planned / Spent keys on the same row; planned as a soft solid bar behind the solid blue spent bar, "Today" highlighted; each day has a spoken label.
- No limit and no plan: Doka `explore` "No budget yet" + Set budget.
- Expected = stop costs (place category → Tickets / Food / Shopping / Other) + each category's "planned" extra (hotel, transport passes).
- Plan tab stop cards show a money bar once the stop has a planned cost: fill = spent / planned (blue, amber from 80 %, red when over) and "¥12,600 / ¥4,000" beside it (red when over). Stops with no planned cost show the spent amount as text.
- Budget alerts: crossing 80 % or 100 % (trip or category) shows a toast with Doka (`shy` / `oops`), once per threshold; the first look at a trip only records the current state. When the app is not in front it is a notification instead ("Food is over budget" · "Open the budget to see where it went.", tap → Budget tab), if Profile → Alerts → Budget alerts is on. Saving a budget asks for notification permission once (ADR-0015).

### Profile → Alerts
- Card with two switches: **Budget alerts** ("When a trip or category reaches 80% or goes over", default on; turning it on asks for notifications) and **Nearby stop alerts** ("When you reach one of today’s stops", default off).
- Turning nearby on first explains it in an alert ("Doka will let you know when you reach one of today’s stops, even when the app is closed. On the next screen, choose “Allow all the time”…" · Not now / Continue), then asks for notifications and "Allow all the time" location; if either is refused, a toast says what to change and the switch stays off.
- The alert: "You’re near <place>" · "Open Doka and check in to collect your points.", once per stop per day; tap → the trip's Journey tab.

### Edit budget (modal)
- Trip total (`MoneyInput`), "¥0 not given to a category" / "Category limits are ¥X over the total", per category a Limit and a Planned field, Save budget.

### Trip → Split
- Summary card: "You are owed ¥53,820" (green) / "You owe" (red) / "You're all square", group total and count, **Settle up** when payments are suggested. No mascot in data cards.
- Balances card: avatar, name ("(you)"), signed amount.
- Feed grouped by day ("Monday, Dec 14 · ¥33,500"): category tile, title, "Mina Park paid · split 3 ways", base amount (+ original amount when in another currency). Tap → expense detail.
- Extended "+ Expense" button (editors). Empty trip: Doka `explore` "No spending yet" + Add expense. Skeletons while loading, retry on error.

### Add / edit expense (modal)
- Keypad opens straight away (`MoneyInput autoOpen`) with the trip currency; the pill switches currency (Common: USD, KHR; recent; all).
- "What for?" (optional, falls back to the category name), category chips (wrap, default Food), Paid by avatar chips (default you), Split segmented control Equal / Exact / % / Shares with a member list (checkboxes for equal, a field per person otherwise) and a live line: "Each pays ¥1,000", "¥300 left to assign", "20% left to assign", "1 share = ¥750". Switching to % or Shares pre-fills an even split.
- Date, receipt (Take photo / Choose photo → thumbnail with remove), **Add expense**. Equal split = amount → Done → Add expense.
- Other currencies convert at fixed demo rates until live FX (CP14); shares are allocated on the converted amount.

### Expense detail
- Category tile, title, base amount (and "$40.00 at the demo rate"), "Shopping · Mina Park paid · Mon, Dec 14", split list per person, receipt photo, Edit / Delete expense (Undo toast).

### Settle up (form sheet)
- Doka `mark` → `cheer` after each payment; "2 payments even out the group." Each suggestion: payer → receiver avatars, amount, **Mark paid**. "Payments made" history. Nothing owed: "Everyone is square" with Doka cheering.

### Trip → Journey
- Full-screen map with a bottom sheet (peek / half / full, `@gorhom/bottom-sheet`).
  - Peek: day strip (Past / Today / Ahead), controls, stats (distance, time, legs, check-ins).
  - Controls: **Start day** today; **Pause** / **Resume** + **End day** while open; "Day complete" when ended; "This day is still ahead" for future days; "No route was recorded this day" for past days without a route; "Location is off" + Turn on when access was denied.
  - Half: legs list (colour bar, "Start → Senso-ji Temple", "1.2 km · 08:40–09:02").
  - Full: Photos with **Add photos** and a 3-column grid; tap opens the viewer.
- Recording banner over the map: pulsing red dot "Recording · 783 m · 11 min", amber "Paused".
- Map: one polyline per leg in `legColors`, dotted grey line across a pause, sun flag per check-in, hollow numbered pins for the day's planned stops, live head dot. Camera follows the head until the user pans; **Follow me** button re-centres.
- Photos: round thumbnail markers on the map (merged with a count when close together); a floating camera button while recording; "Photo pinned to your route" / "3 photos pinned". Leg rows show "1.6 km · 11:10–15:42 · 3 photos" and open the leg.
- Toasts: "Route paused while the app was closed", "Day saved. Nice walk!" (Doka `cheer`). End day asks to confirm on phones.

### Leg (form sheet)
- Title "Leg 3 · Sun 13". Card: leg colour bar, "Kampot Old Market → End", "11:10–15:42", Distance / Moving / Avg speed.
- Photos grid (or "No photos on this leg."), "Spent on this leg" with total, expense rows and **Add expense**.

### Photo viewer (full screen)
- Black background, swipe between photos, pinch or double-tap to zoom, pull to close.
- Top: close, "1 / 3", delete (Undo toast). Bottom: caption field "Add a caption" (read-only text for viewers) and "Sun 13 Dec · 15:42".

### Location (modal)
- Doka `explore`, "Let Doka draw your day", three reasons (only while the day is on, the group sees the route, keep the app open), **Allow location** (starts the day) / **Not now**.
- Denied: Doka `shy`, "Location is off", **Open Settings** / **I turned it on**.

### Check-in sheet
- "Today's plan" (stops in order), then "Nearby" (places in the trip city within 3 km, nearest first, up to 12).
- Row (check-in sheet, `CandidateRow`): place tile, name, "Planned 11:00 · 20 m" / "Nearby · 1.4 km", and either **Check in** (primary) or one reason line with an icon (warning colour), never colour alone:
  - "Get within 150 m to check in" (the distance is already on the line above)
  - "Checked in just now · again in 6 hours" (green check)
  - "Trip isn't on today"
  - "Location unknown · start your day"
- Screen readers hear the full sentence ("Get within 150 metres to check in").
- Success: success haptic, Doka `cheer`, "Checked in at teamLab Planets", `PointsBurst` "+45 pts" (sun badge springs in, five sparks; static with Reduce Motion), breakdown (Museum visit +20 · First visit +15 · Planned stop +10 · On time +5), "Your trip total 150 pts", **Done**.
- Refusals from the repository show an error toast ("You're too far away to check in here.").
- Plan matching: a check-in at a place that is on that day's plan marks the stop Arrived (and earns the planned-stop bonus) even from a Nearby row. The success sheet confirms "Marked arrived on today's plan · Planned 08:30 · now Arrived".
- Not on the plan: the success sheet asks "Not on today's plan — Add Kampot Old Market to today's plan at 15:00?" with **Not now** / **Add to plan**. Adding creates an arrived stop at the check-in time, placed in time order, and the card turns into "Added to today's plan · from this check-in".
- Rows for featured places say "★ Featured · 17 km"; featured places are always in the Nearby list, even past 3 km.
- Opened from the Journey tab (**Check in** on today's day of an active trip) and from Explore.

### Starting from (trip origin)
- New trip has its own **Starting from** step (step 2 of 6, Doka `run`, "Starting from? Where you set off: here, a city or a spot on the map."), after Where. A "Starting from" field (house icon). By default it **is your current location** (`Draft.isHere`): the field fills itself as soon as a position arrives, named by reverse geocoding (`usePlaceName`, expo-location, "Tuol Kouk, Phnom Penh"; falls back to the nearest known city). The first chip shows the state: "📍 Tuol Kouk, Phnom Penh" (selected), "📍 Finding you…" (permission given, waiting for a fix), "📍 Use my current location" (asks permission, then selects), "📍 Turn on location" (denied → Settings). Next chip **🗺️ Pick on the map** opens a full-screen map (`SpotPicker` + `SpotMap`): a fixed gold house pin in the centre, drag the map under it, the card below names the spot live (reverse geocoding) and **Start here** saves it. It opens on the current start, else your position, else the destination. Typing or picking a city chip switches to that city; tapping the 📍 chip switches back. Saved as `Trip.origin` (name + exact lat/lng). Review shows a "Starting from" row. Trip settings shows it read-only.
- Plan, Day 1 only: a dashed card above the first stop — house icon, "Starting from", **Phnom Penh**, "≈ 133 km to Durian Roundabout" (straight-line). The route map adds a dark ⌂ start pin; stop numbers stay 1, 2, 3 (`MapPoint.mark`).

### Explore (tab)
- No active trip: Doka `explore` "No trip on right now".
- Active trip: a full-screen **interactive** map (pan, zoom) with pins for the featured, planned and nearby places **of the city you are in** and your position with a bottom sheet over it (`@gorhom/bottom-sheet`, like Journey). Snap points: peek (Featured heading, just above the tab bar) · 50 % (opens here) · 92 %. Drag down for the map, up for places. Content clears the floating tab bar. In the sheet, top to bottom:
  - **Featured in {city}** (section label, no subtitle): featured places (`Place.blurb`) of the city you are in (closest known place within 30 km, `areaCity`), else of the trip's destination; Nearby uses the same city; your position also sets distance and whether **Check in** shows. A horizontal row that snaps per card (gesture-handler `ScrollView` so it works inside the sheet).
  - `FeaturedCard` is a postcard (196 wide, tap → place detail): cream paper frame (`#FFFDF8`, same in dark mode, like a real card) with a soft drop shadow, tilted −1.5° / +1.5° alternately; the photo (`PlaceBackdrop`) inset 8 px; a postage stamp in the photo corner (dashed border in the place's accent colour from `colorFor`, category icon); caption strip with the name and "LANDMARK · 267 M" in spaced caps. The row has 16 px top and 32 px bottom padding so tilt and shadow are not clipped and the postcards breathe above Today's plan.
  - No position: one compact row (location-off icon, "Turn on location to see places near you", soft **Turn on**); after a no it reads "Location is off in Settings" with **Settings**.
  - "Today's plan" is an itinerary (`PlanRow`), no card: time first (tabular), a ring dot on a dashed rail (green check when already checked in, name dimmed), name, then distance or the reason ("Get within 100 m to check in" in warning colour), soft **Check in** when allowed.
  - "Nearby" is distance-first (`NearRow`), no card: hairline-separated rows led by the distance in 22 pt heavy numerals with a small unit ("187 m", "1.4 km"), then name and category (or the reason), soft **Check in** when allowed. Both open the place on tap; check-in opens the success sheet.

### Place detail (`trip/[tripId]/place/[placeId]`, full screen, no header)
- Opened by tapping a featured card or any Explore row.
- Top: a 420 px full-bleed photo with a soft scrim; the photo credit ("Photo: author · license") sits small at the bottom right.
- Scroll: the photo stays full width (no shrink, corners or dim) and moves up at half speed while the content slides over it (parallax); pulling down stretches it (Reanimated scroll handler, UI thread).
- Fixed top bar over everything: round dark-glass back button; **Star** pill on the right ("Star · 4", turns gold foil "Starred · 5" when on, selection haptic, toast).
- A rounded sheet (28 px top corners) holds the title: gold-outlined "★ Featured" chip for featured places, name (display), blurb (muted), then one row with two facts side by side, each a 36 px soft-blue circle icon + caption label + bold value (one line): the drawn place icon with "Category · Landmark", a map pin with "City · Kampot".
- Stats card (each stat has a 32 px soft-blue circle icon above it: walk, target, star): Away · Check-in range · You could earn (+45), with the points chips (Landmark visit +20 · First visit +15 · Planned stop +10).
- "On your plan": every planned day for the place ("Tue, Dec 15 at 09:30 · Planned / Arrived / Skipped"), or "Not on your plan. Check in here and Doka will offer to add it."
- "Check-ins here": who from the trip checked in, how long ago, points; or "Be the first!".
- Small map with the pin and your position; static (`JourneyMap isStatic`: no pan / zoom / rotate, touches pass through) so the page scrolls over it.
- "Moments from travelers" (last): 2-column grid of public moment photos, caption and "Lena Hoffmann · 12 days ago" on a bottom shade; empty: "No public moments yet. Share a photo from your stop and switch it to Public."
- Bottom bar: **Check in · +45 pts** (gold for featured, primary otherwise) or the one-line reason.

### Map markers
- **You are here** (`Here`): 20 px primary dot with a 3 px white ring and soft shadow, a 34 px `primarySoft` halo, and a primary ring that pulses out to 72 px and fades every 1.8 s (still with Reduce Motion). Always on top.
- **Place pin** (`PlacePin` in `PinMarker`): a teardrop — round bubble with a 2.5 px white border and the white category icon, and a small tip whose point sits exactly on the place (`anchor` on Android, `centerOffset` on iOS). Normal places 32 px primary; featured 40 px gold foil with a deep-gold tip, drawn above other pins. No drop shadow. Markers are live views (MapLibre), so icons draw at once.
- Tapping a pin opens the place detail: the map catches the tap (`onMarkerPress` + marker `identifier`, more reliable than per-marker `onPress`), glides 250 ms to the pin, then opens.
- **Locate me** (`MapButton`): a 48 px round white button with a hairline border and soft shadow, always shown when there is a position. Filled arrow while following, outline arrow after you pan; tap glides back to you. On Explore it rides on top of the sheet (follows the sheet's live `animatedPosition`, fades out when the sheet is near the top) and the map padding follows the snap so the map attribution (OpenStreetMap ⓘ) stays above the sheet.
- **Plan map route line** follows real roads (ADR-0009): solid primary line with a white casing; straight dashed line while loading or offline.
- **Plan map** (`RouteView`): the day's route card shows your position (pulsing `Here`), a locate button and an expand button; expand opens a full-screen map (slide-up modal with a close button). Each stop (`StopMarker`) shows its number circle with the place name underneath in a white pill with a primary outline, bold 15 pt dark text and a soft shadow (one line, max 170 px, ellipsis); the circle's centre sits on the place. Stop state matches the list: **arrived** = green (`success`) circle with ✓ and a green outline on the name; **skipped** = grey (`textMuted`) circle, grey struck-through name; still to visit = blue number. The marker remounts when the state changes so the new color draws on Android. Tapping a stop opens it. Web preview draws the same teardrops in SVG with a white dot.

### Embedded maps
- A map inside a scrolling screen (place detail) is a static preview: `JourneyMap isStatic` turns off pan, zoom, rotate and pitch and lets touches through, so a swipe that starts on the map scrolls the page. On Android it also uses `liteMode` (a static map image). Full-screen maps (Explore, Journey, Replay) stay interactive.

### StatRow
- `Stat.icon?` (optional): a 32 px `primarySoft` circle with the icon in `primary` above the value. Used on the place detail; other screens show no icons.

### Photo viewer sharing
- Your own stop moments show a pill next to the date: "🔒 Only trip" or "🌐 Public" (filled). Public moments appear on the place page for every traveler; toast "Shared on the place page" / "Only your trip can see it".

### Sample pictures
- `assets/images/places/*.jpg`: eight real photos (Old Bridge Kampot, Bokor church, La Plantation pepper farm, Kep crab market, Eiffel Tower at night, Louvre, Tanah Lot, Tegallalang) from Wikimedia Commons, 1280 px wide, under CC0 / CC BY / CC BY-SA. Authors, licenses and sources are in `assets/images/places/CREDITS.md` and in `src/screens/place/image.ts` (`placePhoto(key) → { source, credit }`); the credit is shown on the detail screen.

### Teleport (dev)
- Profile → Dev → "Teleport to place": places grouped by city; tap to stand ~20 m from it; **Clear teleport** goes back to the walk position.

### Points (trip section)
- Hero card: "Your points", the number alone in display size, "#2 of 3 · 2 check-ins", the "Rewards · Coming soon" info pill, **Check in** (active trip, editors) and **Summary**. No mascot in data cards.
- Leaderboard: rank circle (first is sun yellow), avatar, name ("You" for me, row tinted), check-ins, points. Ties go to whoever got there first.
- "Your check-ins": grouped by day, newest first; place tile, name, time, "+50". The bonus breakdown lives on the check-in success screen only.
- No check-ins: Doka `explore` empty state.

### Profile
- Passport ID page (`src/screens/profile/passport.tsx`): cream paper (same in dark mode, like the Explore postcards) with a soft shadow; a primary band "PASSPORT" (spaced caps) / "TRIPWITHDOKA"; a 76 × 96 photo box showing the profile photo, or a soft blue person silhouette (`Silhouette` in `@/ui`) when there is none, with a small camera badge (tap → choose a new photo, or Change / Remove when one is set); fields NAME, USERNAME (`@sam.rivers`, `—` if unset), HOME CURRENCY (tiny spaced-caps labels); a machine-readable zone of two monospace lines (`P<TWD<TRAVELER<JANE<<<…`; the second line starts with the username). A guilloche security pattern (`guilloche.tsx`, SVG: 20 interlaced sine waves in blue / mint at 13 % plus a spirograph rosette on the right) fills the page behind the fields. Doka (`hello`, with backpack, 64 px) stands at the right end of the machine-readable zone like a hologram sticker; the zone lines clip before it, so Doka never sits behind text.
- Points (no card, hairlines above and below): lifetime points in 48 pt heavy numerals, "POINTS EARNED" in spaced caps; on the right check-ins and trips (trips = stamps shown). Under the label, a soft pill "ⓘ Rewards · Coming soon" (`RewardsInfo`, also on the Points tab hero) opens an alert: points will be exchangeable for rewards in a later release; points earned now count. Badges and levels are gone (ADR-0012).
- **Stamps**: a cream passport visa page (`visa-page.tsx`, same guilloche, "VISAS" / "PAGE 02" in spaced caps) holding one tilted round ink stamp (`InkStamp`, shared with past-trip tickets) per active or past trip — destination code and "SEP 26", in the trip's accent colour, three per row with staggered drops so it looks hand-stamped. Tap → that trip. No trips yet: a dashed "YOUR FIRST STAMP" circle and "Start a trip and Doka stamps it here."
### Make it yours (`(app)/setup`, after creating an account)
- Shown once to a signed-in user with no username (root layout guard); no back button, no tabs.
- Same frame as sign in (`AuthScreen` with `canGoBack={false}`). Hero: an illustrated street map (`map-pattern.tsx`, SVG: primary-soft land, white roads, a light-blue river, mint parks, a dotted route between two gold pins) with a blue fade rising from the bottom edge. In the middle a 136 px round photo in a white ring with a soft shadow and a camera badge; empty = person silhouette. Doka (`hello`, 76) stands at its lower left. Under it a white pill "Add a photo · optional" / "Change photo". The picker crops square (`pickAvatar`, `allowsEditing`, 1:1) and uploads right away (spinner on the photo; failure → toast).
- White sheet: "Make it yours" / "Pick the name your travel buddies will find you by.", a Username field (`@` icon, lower case, no spaces, max 20) prefilled from the name (`Sam Rivers` → `sam.rivers`). Rules show inline as you type; availability is checked 400 ms after typing stops ("Checking…"), then a soft blue row "✓ @sam.rivers is free. It's yours if you want it." or the reason (taken, reserved).
- Footer: **Issue my passport** (enabled only when the name is free), "You can change your photo any time on Profile." Pressing it drops a red **ISSUED · 17 DEC 26** ink stamp on the photo (zoom in), saves the username after 0.9 s, and the app opens.

### Profile settings
- Sections with a muted label instead of cards: **Home currency** (chips), **Appearance** (segmented **System · Light · Dark**), **More** (one card of rows: Join a trip with a code, Sync issues, dev tools in dev builds), then **Reset demo data** (ghost) and **Sign out** (danger). The appearance choice is saved on the phone (`appearance` store) and switches the whole app at once (screens, headers, status bar, maps: OpenFreeMap `liberty` recoloured to a clean, Grab-like light palette — warm near-white land, white side roads, grey main roads and highways, light blue water, green parks, place labels coloured by type (ADR-0011) — and `dark`).

### Trip summary (`trip/[tripId]/summary`)
- Hero: "SO FAR" / "TRIP COMPLETE", name, destination and dates, Doka `cheer`, stats Days · Walked · Check-ins · Points.
- Spend: small `BudgetRing` with the spent amount, state badge, "of $1,500.00", top 3 categories, **Settle up** when payments are suggested, else "Everyone is square."
- Photo highlights (up to 6, open the viewer), "Replay a day" rows (date, distance walked).

### Replay (`trip/[tripId]/replay`, modal)
- Map with the whole route in sky blue and the walked part in primary blue, the moving dot and check-in flags appearing as they are passed.
- Panel: day chips when there are several recorded days, clock time ("08:48") and "568 m of 2.3 km", scrubber (`@react-native-community/slider`), **Play / Pause / Play again**, speed 1× / 2× / 4×.
- A 3-hour day plays in about 20 s at 1× (8–30 s). Photos pop up as a card for 1.5 s when the dot passes their time, once each.
- Reanimated drives `progress` 0→1; the screen follows the step index. Opened from the Journey tab (**Replay day** on a finished day) and the summary.

## Design tokens

Located in `src/ui/theme/tokens.ts`.

### Gold
- `gold` token (`light`, `base`, `deep`, `ink`, `cream`, `night`, `black`, `foil` gradient, `glow`, `sheen`) for featured / premium surfaces only. 

### Colour

Blue, minimalist, playful. One strong blue for actions, soft blue surfaces, and sunny yellow only for reward moments (points, badges, flags). Contrast checked: `primary` on white 5.4:1, `text` on `bg` 15.9:1.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `primary` | `#2A5CF2` | `#6E9BFF` | Primary actions, active tab, Doka's body |
| `primarySoft` | `#EAF1FF` | `#16224A` | Chips, selected rows, splash and icon background |
| `sky` | `#A9C4FF` | `#3A57A8` | Route trail, Doka's wings and spikes |
| `sun` | `#FFC83D` | `#FFD466` | Points, badges, check-in flag, Doka's horns and tail pin (never for text on white) |
| `cheek` | `#FFA6C9` | `#FFA6C9` | Mascot only |
| `success` | `#15803D` | `#4ADE80` | Under budget, verified |
| `warning` | `#B45309` | `#FBBF24` | 80 %+ budget |
| `danger` | `#DC2626` | `#F87171` | Over budget, rejected |
| `bg` | `#F5F8FF` | `#0B1020` | Screen background |
| `surface` | `#FFFFFF` | `#141A2E` | Cards, sheets |
| `text` | `#0F1B3D` | `#F1F5FF` | Primary text, mascot eyes |
| `textMuted` | `#5B6B8C` | `#9AA8C7` | Secondary text |
| `border` | `#E3EAF7` | `#232B45` | Hairlines |

Leg palette (cycled): `#2A5CF2 #FFB020 #FF6FA8 #1FC8A0 #8B5CF6 #FF7A45`.

### Shape

Soft and round, Zenly-like: generous radii, pill buttons, chunky bottom sheets, no hard corners or heavy borders.

### Spacing, radius, type, motion

| Group | Tokens |
|-------|--------|
| Space | `xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32 · xxxl 48` |
| Radius | `sm 6 · md 10 · lg 14 · xl 18 · pill 999` (tightened 2026-12-17: cards read professional, not bubbly; buttons, chips and the tab bar stay pills) |
| Type | Platform scale. iOS (Apple HIG): `display 34/41 · title 22/28 · headline 17/22 · body 17/22 · callout 15/20 · caption 13/18`. Android (Material 3): `display 32/40 · title 22/28 · headline 16/24 · body 16/24 · callout 14/20 · caption 12/16`. Display heavy, title bold, headline semibold; money uses tabular-nums. Never disable font scaling. |
| Elevation | `card: 0 1 3 / 6 %` · `raised: 0 1 3 / 12 %` · `sheet: 0 -4 24 / 10 %` |
| Motion | `fast 150 ms · base 250 ms · slow 400 ms`, springs `{ damping 18, stiffness 180 }` |

## Sign in & register

One screen with two modes (`src/screens/auth`). Soft blue background, Doka (140) sitting on the edge of a white sheet that holds the form. The "Create an account" / "Sign in" link swaps the form in place; only Doka animates: Doka runs off-screen with the backpack (left toward register, right toward sign in), the form swaps while Doka is away, Doka runs back in from the other side and pops into `hello` (sign in) or `explore` (register); `shy` while typing a password. Reduce Motion skips the run. After credentials are accepted a full-screen **Preparing** moment shows Doka running in place with the backpack over a moving dashed path and stepping captions ("Packing the backpack…", "Unfolding the map…", "Counting the coins…", "Ready to go!") while the profile and trips are prefetched (minimum 1.6 s), then the app opens. Unexpected errors show a friendly message instead of the raw error. Back returns to welcome even when there is no history; the auth gate redirects signed-out users to `/welcome`. Fields have a leading icon, show/hide password, inline errors and hints; server errors show in a banner above the button.

## Logo (2026-12-21)

Files in `assets/brand/` (SVG is the source; PNGs are 1024 / 2400 px exports; letters are outlined shapes, so no font is needed to show them):

| File | Use |
|---|---|
| `dokatrip-logo.svg` | main logo on light backgrounds: symbol + “Doka” navy `#0E1A3B` + “Trip” blue `#2A5CF2` |
| `dokatrip-logo-white.svg` | on blue or photos: white symbol and wordmark, yellow pin |
| `dokatrip-mark.svg` | symbol alone (avatars, favicon, small spaces) |
| `dokatrip-icon.svg` | square app-icon artwork: white symbol on blue (the store / launcher rounds the corners) |
| `dokatrip-preview.png` | all versions on one sheet |

- Symbol: a bold rounded “D” with a yellow `#FFC83D` map pin inside it (the pin's hole shows the D's colour): DokaTrip + “where you go”.
- Wordmark: Plus Jakarta Sans ExtraBold (OFL), letter spacing −2 %.
- Keep clear space of half the symbol's width around the logo; the symbol alone works down to 24 px. Don't recolour the pin, stretch, or add effects.
- Doka the mascot stays the app's friendly character in screens; the logo is for the brand (store, splash, website). The app icon is still the mascot until the owner picks.


### App icon options (2026-12-21)
Owner asked for a professional, symmetric icon with a pattern. Three options in `assets/brand/icon-options/` (1024 px SVG + PNG; `preview.png` shows each as a rounded square, small, and as an Android circle; everything sits inside the round safe zone):
- **A · Ripple**: blue gradient, yellow pin with a white ring and blue centre, ripples spreading from the tip.
- **B · Map grid**: blue gradient with a dot grid that fades in toward the edges, white pin with a yellow centre, a thin ring.
- **C · Compass**: navy-to-blue, yellow four-point compass star over a faint second star, 72 ticks around, a small blue pin in the white centre.
Doka versions (owner asked "should look like Doka?"), a symmetric close-up of the mascot's face: round blue head, short rounded yellow horns, soft wings, the yellow pin on his belly; `doka-preview.png`:
- **D · Doka sky**: pale blue with a faint dot grid.
- **E · Doka sun**: warm yellow with soft white rings.
- **F · Doka night**: navy with dots and faint gold rings.
The app icon stays the full-body mascot until the owner picks one.

D-mark versions (owner: likes the D logo but it looked AI-made): flat colours only (no gradients, gloss or shadows), built on a 64 px grid with one corner radius; the bowl is half the letter's height and the D's counter **is** the map pin (negative space), so letter and place are one shape. `d-construction.svg` shows the grid, the safe zone and the geometry; `d-preview.png` shows them:
- **G · Blue**: white D on brand blue, pin filled yellow with a blue dot.
- **H · Yellow**: navy D on yellow, the pin cut out so the yellow shows through, navy dot.
- **I · Navy**: white D on navy, pin cut out, yellow dot.

Doka D versions (owner: "not too clean? should have our mascot also?"): the D becomes Doka — flat, same grid letter, with Doka's short rounded horns and spikes on top, his eyes, cheeks and smile inside the bowl, and his tail curling out of the D into the map pin, like the mascot. Optically centred (shifted left to balance the tail). `dokad-preview.png`:
- **J · Doka D on yellow**: blue Doka D, white horns and white pin.
- **K · Doka D on sky**: pale blue background, yellow horns and pin.
- **L · Doka D on navy**: navy background, yellow horns and pin.

Later the same day (2026-12-21) the owner also saw: M–O, the pin moved into the face (`eyes-preview.png`); P–R, symmetric Doka-pin shapes (`sym-preview.png`); and a flat geometric Doka pin with a wordmark, after a reference sheet of geometric logos (tried as the icon, then a cuter version with wings and a face). The owner rejected all of them ("not good at all"), so the app icon, logo files and `LogoMark` went back to the mascot icon and the D-with-pin mark. **The icon is still open**; pick it up again later.

D with Doka inside (owner's reference: a solid D with a dog's head in negative space): a solid one-colour D with baby Doka's head in profile cut out of it — chubby round head, short snout, a horn curving back, small spikes down the neck, a sparkly eye and a little smile — his neck leaving through the bottom of the D while the stem and the bottom stay solid. `dd-sky.svg` (blue on sky), `dd-yellow.svg` (navy on yellow), `dd-blue.svg` (white on blue); `dd-preview.png`.

Owner: "where is Doka mascot?" (the silhouette lost him). So the real mascot artwork (`assets/mascot/mark.svg`, in his own colours) now stands inside a bold D frame — feet on the bottom bar, the white counter behind him, his horns, wings and pin tail overlapping the frame. `dm-navy.svg` (navy D on sky), `dm-yellow.svg` (yellow D on sky), `dm-blue.svg` (blue D on yellow); `dm-preview.png`.

Owner: "I mean the design into outline like the ref". Doka's own outline, traced from the mascot shapes (body, horns, spikes, wings, feet, pin tail), cut out of a solid one-colour D like the dog in the reference; he faces forward, so he is symmetric. Eyes with sparkles and his wavy smile are drawn back in the D's colour, and thin gaps keep the pin and body apart. `do-sky.svg` (blue D on sky), `do-yellow.svg` (navy D on yellow), `do-blue.svg` (white D on blue); `do-preview.png`.
## Mascot — Doka

Doka is a chubby baby dragon and your travel buddy. Wings say adventure, the tail ends in a yellow map pin (every place you plan, check in at and pass through), and the yellow horns tie it to rewards. Big sparkly eyes, pink cheeks and one tiny fang keep it cute rather than scary. In the app Doka is the animated `<Doka pose size />` component (`src/ui/doka`), built from `react-native-svg` layers moved by Reanimated. The SVGs in `assets/mascot/` are the source artwork for the app icon and splash.

Motion (plays for about 8 s after Doka appears, then rests, to save battery; off when the system Reduce Motion setting is on):

| Part | Motion |
|------|--------|
| Body | Gentle breathing squash (1.8 s) |
| Eyes | Blink every ~3 s (not in `cheer`) |
| Tail | Sway around its base (1.3 s) |
| Wings | Little flaps (0.7 s) |
| `hello` | Waving arm |
| `cheer` | Hop with squashing shadow, both arms waving, twinkling sparkles |
| `explore` | Flag flutters |
| `oops` | Sweat drop slides down and fades |
| `shy` | Paws over the eyes (used while a password field is focused) |
| `run` | Backpack on, feet stepping, arms swinging, body bouncing; `facing` flips the direction |
| Backpack | `hasPack` prop: on for sign in (packed, returning traveler), off for register (not packed yet) and on the preparing screen |
| Any pose change | Quick squash-and-spring pop, so switching screens or states reads as Doka reacting |

| File | Pose | Use it for |
|------|------|------------|
| `hello.svg` | Waving | Welcome, sign-in, onboarding, profile header |
| `cheer.svg` | Happy eyes, open grin, sparkles | Check-in success, badge earned, trip completed, settled up |
| `explore.svg` | Looking at a yellow flag | Empty states, "Start your day", no trips yet |
| `oops.svg` | Sweat drop, wobbly mouth | Errors, offline, permission denied, sync issues |
| `mark.svg` | Neutral | Small spots: tab header, loading, splash |

Rules:
- Max one mascot per screen; never next to dense data (budget tables, expense lists).
- Size 120–200 pt in empty states, 64–96 pt inline.
- Keep the shapes and colours as drawn; don't recolour per screen.
- App icon, splash and Android adaptive/monochrome icons in `assets/images/` are exported from the same artwork.

## Component inventory (`src/ui`)

Import everything from `@/ui`. Built in CP01 unless noted.

| Component | Notes |
|-----------|-------|
| `Screen` | Scrolling screen with background, padding, optional large rounded `title` (tab screens) |
| `Text` | `variant` from the type ramp, `tone` for colour (`default · muted · primary · onPrimary · success · warning · danger`) |
| `Icon` | `expo-symbols` for small in-screen icons: `name={{ ios: 'map', android: 'map' }}` |
| `Button` | Pill; `primary / secondary / ghost / danger`, `sm / md / lg`, optional leading `icon`, loading, disabled, light haptic |
| `IconButton` | Requires `label`; `filled` for the round primary version |
| `Card` | Flat rounded surface with padding and a hairline border (no shadow); content via `children` |
| `Section` | Muted semibold label above its `children` (stop page, Profile) |
| `Chip`, `ChipGroup` | Single or `multiple` select, selection haptic |
| `SegmentedControl` | Pill segments for 2–3 choices (Trips list, Appearance, List · Map, stop status) |
| `ListRow` | `leading`, title, subtitle, `trailing`, chevron when `onPress` |
| `Avatar`, `AvatarStack` | Photo or initials; stack shows `+N` |
| `ProgressBar` | Ratio → primary / warning (≥ 80 %) / danger (> 100 %), accessible value |
| `EmptyState` | Doka pose (default `explore`), title, message, actions as `children` |
| `Skeleton` | Pulsing placeholder, respects reduced motion |
| `RouteMap` | Day route map: numbered pins + dashed line, fits to points (MapLibre; SVG sketch on web) |
| `Toaster`, `toast` | Bottom toast with an optional action such as Undo |
| `MoneyText` | Integer minor units → `Intl.NumberFormat` with the narrow symbol; `compact` ($1.2M) and `signed` (+ green / − red) variants; tabular digits |
| `MoneyInput`, `Keypad` | Big amount + currency pill; tapping the amount opens a keypad sheet (60 pt keys, decimal key hidden for 0-digit currencies, long-press delete clears, haptic per key); text never becomes a float |
| `CurrencySheet` | Native page sheet: search by code, name or country; recent currencies (last 5) on top |
| `CategoryChips`, `CategoryIcon` | Expense categories with chunky 2.4-stroke icons, sky fill when selected (`src/screens/money`) |
| `BudgetRing` | Animated SVG ring (Reanimated, Reduce Motion aware) with any centre content |
| `Pill` | Small status / role label (`primary`, `neutral`, `success`, `warning`) |
| `DateField` | Labelled date or time row (`mode`): native compact picker on iOS, Material dialog on Android |
| `Doka` | Animated mascot in a pose, decorative (`accessible={false}`) |
| `TabBar`, `TabIcon` | Floating pill tab bar with equal-width slots; the active tab's blue bubble fades and scales in while its label opens to its measured width, all on one `motion.base` (250 ms) ease-out timing, reversed for the tab being left; no springs, siblings never move; selection haptic. Custom chunky rounded icons (`trips`, `explore`, `profile`) on a 24 grid, 2.4 stroke, sky fill when active |
| `MoneyText`, `MoneyInput` | CP05, built on `src/domain/money.ts` |
| `BudgetRing` | CP07 |
| `MapView` + `RoutePolyline`, `PhotoMarker`, `PlaceMarker`, `CheckInMarker` | CP04/CP08–CP10, in `src/ui/map` via adapter |
| `PointsBurst` | CP10 |

Sheets are native `formSheet` routes (configured in the root layout), not a component.

## Empty / error / loading states

Every list screen defines all three. Copy examples:
- No trips: "Where to next? Plan your first trip."
- No expenses: "No spending yet. Tap + to log your first expense."
- Not recording: "Start your day to draw your route on the map."
- Location denied: explain why + "Open settings".

When a screen breaks (since CP16, 2026-12-21): every route exports the shared `ErrorBoundary` (`src/screens/error-screen.tsx`), so only that screen is replaced: Doka `oops`, "Something went wrong", "This screen hit a problem. Your trips and plans are safe.", primary **Try again** (renders the screen again) and ghost **Go to my trips**. The error is sent to crash reports.

## Accessibility checklist

- All money read as full phrase ("twelve dollars fifty, over budget"). Since CP16: every `MoneyText` gives screen readers `spokenMoney` ("12.50 US dollars", "500,000 Cambodian riels", "minus 3 US dollars"; signed amounts say plus / minus) instead of symbols like ៛.
- Animations follow the phone's Remove animations setting (Reanimated `ReduceMotion.System`, the default).
- Long lists use `FlashList` (`@shopify/flash-list`): the Split tab's expenses are one row each, drawn only while on screen; each day still looks like one card.
- Map has a list alternative (legs list, stops list).
- Colour is never the only state signal (icons + text on budget states).
- Respect reduced motion: replace springs with fades.
- Mascot images are decorative: `accessible={false}`; the message text carries the meaning.


### Saving (Busy)
- Any save, update or delete (every TanStack mutation) shows the same full-screen loader as sign-up's "Doka is preparing" (`Loader`): light blue (`primarySoft`) screen, Doka running with her pack (180 px) on the moving sky-blue road, title "Doka is saving" and a line that loops every 1.2 s ("Packing it up…", "Flying it over…", "Writing it down…", "Almost there…"). Covers iOS sheets too (`FullWindowOverlay`). Appears at once and stays at least 0.9 s so it never flickers. Reduce Motion stops the road.
- Instant, optimistic actions opt out with `meta: { quiet: true }`: reorder stops, star a place, mark a badge seen.


### Share a bank receipt (ADR-0010)
- In the bank app, share the payment screenshot → pick **DokaTrip** (dev build only).
- Opening: on Android the share arrives as an event, so `useOpenShare` (root layout) opens `/share` when a share is waiting and you are signed in; on iOS the share extension link is redirected by `+native-intent`.
- `/share` ("Add receipt"): full-screen Doka loader "Doka is reading" while the text is read on the phone.
- After reading: receipt thumbnail, the amount found (or "Amount not found") and payee, then **Add it to which trip?** with the hint "Paid before you set off, like gas or a repair? Pick the upcoming trip." Lists in-progress trips first, then upcoming ones, each row shows the trip name, the place and its dates on a second line ("Dec 20 – 23, 2026"), and a pill **Now** (in progress, blue) or **Upcoming**. Always asks, even with one trip in progress, so costs before a trip go to the right one. No trips → "No trip to add it to".
- Picking a trip opens its **Add expense** with the receipt attached and amount, currency and note (payee) filled in when found; the date is today (the day it was paid), even for an upcoming trip; check and Save.

### Place kinds

18 kinds, like Google Maps, each with a Material (Android) / SF Symbol (iOS) icon and a colour family, in `src/screens/stop/category.ts`:

- Orange, eat & drink: Restaurant, Café, Bar.
- Pink: Hotel.
- Teal, see & do: Temple, Landmark, Museum, Activity.
- Green, outdoors: Nature, Beach, Viewpoint.
- Blue, shops & getting around: Market, Shop, Transport.
- Grey, services: Gas, ATM & bank, Other. Red: Health.

`KindPicker` shows them as one sideways-scrolling row of pills (icon + label), so the panel stays short and never covers the map pin; it scrolls the chosen or guessed kind into view; the chosen pill fills with its colour and a white icon. Place tiles use the kind colour at 12% behind the icon in full colour. The name guess picks a kind from words like hotel, guesthouse, boutique, temple/wat, beach, café, bank, pharmacy.

