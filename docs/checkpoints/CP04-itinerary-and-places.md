# CP04 — Itinerary & Places (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** plan days with stops, reorder them, and see the day on a map, on demo places.

## Read first
- [features/trips-and-itinerary.md](../features/trips-and-itinerary.md) → days, stops, ordering, map view
- [04 Design patterns → Adapter (Places)](../04-design-patterns.md)
- [ADR-0003 Maps](../adr/0003-maps-library.md)
- [07 UI/UX design system](../07-ui-ux-design-system.md)

## Tasks
1. Plan tab: day chips with dates, a timeline of stop cards (time, place, category icon, expected cost), add-stop button per day.
2. Add stop: search over the demo places (simple name filter), category chips, then a short form (time, notes, expected cost).
3. Stop detail sheet: edit, move to another day, delete with undo toast.
4. Drag to reorder within a day using an existing list library (pick at build time; must run in Expo Go).
5. List / map toggle: map (`react-native-maps`, MapLibre since ADR-0011) with numbered markers, a dashed line in stop order, fit to the day.
6. Add about 60 demo places in Tokyo, Paris and Bali to the seed.

## Acceptance criteria
- [ ] Reordering and adding stops update the timeline and the map immediately.
- [ ] Map shows the selected day's stops in order and fits them on screen in Expo Go.
- [ ] Empty day shows a Doka empty state with an add button.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Build notes
- Reorder list: `react-native-reorderable-list` (JS only, Reanimated + Gesture Handler, runs in Expo Go). Positions use `fractional-indexing`; a reorder rewrites the day's keys, add / move append after the last key.
- Toasts: `react-native-toast-message`. `sonner-native` was tried and dropped: its swipe worklet reads a function before it is defined once the worklets Babel plugin runs, which crashes at startup.
- Delete has no confirmation dialog; the Undo toast is the safety net.
- Added after review: `Stop.visit` ('arrived' | 'skipped', unset = planned) and `Stop.moments` (local image URIs). This is the Phase A stand-in: CP10 check-ins will set `arrived` automatically. Since CP09 the moments are `photos` rows with `stopId` (local DB v7); `Stop.moments` is gone.
- Places carry a `city`; the add-stop search shows places of the trip's city (first part of the destination).

## Later (backend phase)
- Fractional `position` and conflict-safe moves (CP13).
- Real place search provider (ADR-0004) behind `PlacesProvider` (CP13).
