# CP09 — Photos & Legs (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** photos pinned on the route and grouped per leg.

## Read first
- [features/journey-map.md](../features/journey-map.md) → photos, map rendering, leg detail
- [03 System architecture → Media architecture](../03-system-architecture.md)
- [07 UI/UX design system](../07-ui-ux-design-system.md)

## Tasks
1. Photo markers on the journey map (round thumbnails, simple clustering).
2. Photo grid in the journey sheet; camera button while recording.
3. Pick photos with `expo-image-picker`; place them on the current point of the simulated walk.
4. Leg detail sheet: distance, time, photos, spend on that leg.
5. Photo viewer: swipe between photos, caption edit, delete.

## Acceptance criteria
- [ ] Adding a photo shows it on the map and in its leg immediately.
- [ ] Viewer gestures feel native (swipe, pinch, dismiss).
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Build notes
- Photos are one `photos` table for the whole trip (see [11 Frontend data model](../11-frontend-data-model.md)): journey photos carry `sessionId`, Plan stop moments carry `stopId`. Local DB v7.
- Picking: `src/lib/media.ts` wraps `expo-image-picker` (library, multi-select up to 10; camera with permission; web falls back to the library).
- Placement: a journey photo goes on the latest point of that day's route (the live walk head while recording), with the point's route time so it lands in the current leg. Several photos get one second apart. A stop moment goes on the stop's place.
- Map: round 40 px thumbnails with a white ring; photos within 60 m merge into one marker with a count (`clusterPhotos`, greedy, geolib). Markers track view changes until the thumbnail loads so Android draws them.
- Journey sheet: Photos header with **Add photos**, 3-column grid; floating camera button (bottom left, above the sheet) while the day is recording. Leg rows show the photo count and open the leg.
- Leg detail (`trip/[tripId]/leg/[legId]`, leg id `sessionId:index`): colour bar, from → to, time span, distance, moving time (pauses excluded), average speed, photos, and spend: expenses linked to the leg's destination stop plus unlinked, non-stay expenses spent during the leg. Add expense shortcut.
- Viewer (`trip/[tripId]/photo/[photoId]`, full screen, fade): `react-native-zoom-toolkit` `Gallery` for swipe, pinch / double-tap zoom and pull up or down to close. It pages through the same day (or the same stop). Top bar: close, "2 / 5", delete (toast with Undo). Bottom: caption field (saves on blur / done) and taken time. `react-native-awesome-gallery` was rejected: it requires Gesture Handler 2.

## Later (backend phase)
- EXIF GPS and time reading, compression, file storage and upload (CP15).
