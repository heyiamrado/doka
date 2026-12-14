# CP08 — Journey Map (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** the journey screen: a live-looking route on the map, driven by a simulated walk.

## Read first
- [features/journey-map.md](../features/journey-map.md) → concepts, recording pipeline, map rendering, privacy
- [04 Design patterns → Facade (LocationService)](../04-design-patterns.md)
- [02 Domain model → Day session state machine](../02-domain-model.md)
- [07 UI/UX design system](../07-ui-ux-design-system.md)

## Tasks
1. Journey tab: full-screen map with a bottom sheet (peek / half / full) built with an existing sheet library or native form sheet.
2. Start / Pause / Resume / End day controls, recording banner, live stats (time, distance, stops).
3. Simulated walk: replays a seeded Tokyo route point by point so the line draws live in Expo Go.
4. Legs as polylines in the leg palette, dotted gaps, day picker for past days.
5. Location permission rationale screen and denied state (design only).

## Acceptance criteria
- [ ] The simulated walk draws smoothly in Expo Go on the phone.
- [ ] Sheet and map gestures never fight each other.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Build notes
- Sheet: `@gorhom/bottom-sheet` 5 (peek 250 / 55 % / 90 %, `BottomSheetScrollView`); runs on Gesture Handler 3's `Gesture` API in Expo Go. The map sits behind the sheet, so map pans and sheet drags never share a gesture.
- Data: `sessions`, `tracks` (points per session) and `checkIns` tables, local DB v6; see [11 Frontend data model](../11-frontend-data-model.md). Day 1 of Tokyo is seeded as a finished day (hotel → Senso-ji → Skytree, lunch pause, back) with two check-ins, so it draws three legs and a dotted gap.
- Simulated walk (`features/journey/hooks/walker.ts`): a module timer feeds one point every 0.4 s along a path through the day's stops (`walkPath`, geolib), 18 s apart in route time; points flush to the repository every 10. Pause stops the timer and the next point starts a dotted gap. If the app reloads while a day is active, the walk resumes with a gap and the toast "Route paused while the app was closed".
- `splitLegs` (cut the track at check-ins, keep pauses as segments, geolib path length) and the session state machine are small tested helpers; CP15 replaces the walk with `expo-location`, filtering and simplification.
- Map: `JourneyMap` in `src/ui/map` (MapLibre since ADR-0011, was react-native-maps: leg polylines width 5 in `legColors`, dotted grey gaps, sun flags for check-ins, hollow numbered pins for the day's stops, live head dot). The camera follows the head until you pan; a Follow me button brings it back. Web draws an SVG sketch.
- Location permission is design only: `location-access` device store, rationale screen `trip/[tripId]/location` (Allow / Not now) and a denied state with Open Settings. "Allow" starts the day.
- End day asks for confirmation on phones (`Alert`); the walk end shows "You reached the last stop" and makes End day the primary button.
- Day picker reuses the Plan `DayStrip` with captions Past / Today / Ahead. Only today can be recorded; viewers cannot record.
- Photos section is a placeholder until CP09.

## Later (backend phase)
- Real GPS via `expo-location`, filtering, simplification, distance and leg building with tests (CP15).
- Background tracking (CP17).
