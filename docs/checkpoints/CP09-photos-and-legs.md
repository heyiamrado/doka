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

## Later (backend phase)
- EXIF GPS and time reading, compression, file storage and upload (CP15).
