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

## Later (backend phase)
- Real GPS via `expo-location`, filtering, simplification, distance and leg building with tests (CP15).
- Background tracking (CP17).
