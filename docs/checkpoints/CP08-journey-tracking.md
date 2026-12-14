# CP08 — Journey: Day Sessions & Route Tracking (UI + device)

**Goal:** start a day, record the route while the app is open, see it live on the map. Stored locally.

## Read first
- [features/journey-map.md](../features/journey-map.md) → concepts, recording pipeline, map rendering, privacy
- [04 Design patterns → Facade (LocationService)](../04-design-patterns.md)
- [02 Domain model → Day session state machine](../02-domain-model.md)

## Tasks
1. `npx expo install expo-location`; permission strings in `app.config.ts`; rationale screen + denied state.
2. Domain + tests: `journey/domain/filter.ts`, `simplify.ts` (Douglas–Peucker), `distance.ts` (haversine), `session-machine.ts`, `build-legs.ts`.
3. `LocationService` facade (foreground), `sessionStore` with live path.
4. `JourneyRepository` local (sessions, points appended in batches, legs computed with `buildLegs`).
5. Journey tab: full-screen map, bottom sheet (peek/half/full), Start / Pause / Resume / End day, live stats, recording banner, day picker for past sessions.
6. Leg polylines in palette colours; dotted gap when the app was backgrounded.
7. Simulated route button in the dev menu (replays a seeded Tokyo walk) so the map can be tested at a desk.
8. Delete a day's track.

## Acceptance criteria
- [ ] Walking test: route drawn live, distance within ±10 %.
- [ ] Only one active session at a time.
- [ ] Simulated walk draws correctly in Expo Go.

## Out of scope
Background tracking (CP17), photos (CP09), check-in splitting (CP10).
