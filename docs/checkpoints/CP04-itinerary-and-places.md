# CP04 — Itinerary & Places (UI)

**Goal:** plan days with stops, reorder by drag, see the day on a map.

## Read first
- [features/trips-and-itinerary.md](../features/trips-and-itinerary.md) → days, stops, ordering, map view
- [04 Design patterns → Adapter (Places)](../04-design-patterns.md)
- [ADR-0003 Maps](../adr/0003-maps-library.md)

## Tasks
1. `PlacesProvider` interface + `MockPlacesProvider` (≈ 60 seeded places in 3 cities with categories and coordinates; fuzzy search by name).
2. `ItineraryRepository` local implementation; fractional-index `position` (`fractional-indexing` package).
3. Install `react-native-maps` (`npx expo install`); `src/ui/map` adapter with `MapView`, `PlaceMarker`.
4. Plan tab: day chips, stops per day, add stop (`stop/new` search → form), stop detail/edit sheet, delete, drag reorder within a day and move to another day.
5. List/map toggle: numbered markers, dashed connectors, fit to day.
6. Expected cost per stop with `MoneyInput` (integer minor units).

## Acceptance criteria
- [ ] Reordering changes only the moved stop's `position`.
- [ ] Map shows the selected day's stops in order and fits them on screen.
- [ ] Works in Expo Go on the phone.

## Out of scope
Real place search (Google Places in CP13).
