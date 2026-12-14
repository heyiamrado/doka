# CP11 — Badges, Leaderboard, Summary & Replay (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** the reward and memory layer, then a full UX review of Phase A.

## Read first
- [features/check-ins-and-points.md](../features/check-ins-and-points.md) → badges, leaderboard
- [features/journey-map.md](../features/journey-map.md) → replay
- [features/trips-and-itinerary.md](../features/trips-and-itinerary.md) → trip status
- [07 UI/UX design system](../07-ui-ux-design-system.md)

## Tasks
1. Points tab: leaderboard (demo friends), my check-in timeline, trip badges.
2. Profile: lifetime points, level, badges grid (locked badges greyed with their criteria).
3. Badge earned celebration (one-time) with Doka.
4. Trip summary screen: spend vs budget, top categories, distance, check-ins, badges, photo highlights, settle-up button.
5. Replay screen: Reanimated progress along the route, photo pop-ups, speed controls.
6. Phase A UX review: walk every screen on the phone in light and dark mode; polish loading / empty / error states and copy.

## Acceptance criteria
- [ ] Every route in doc 07 is a finished screen on demo data.
- [ ] The app feels complete to a tester who doesn't know the backend is missing.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Later (backend phase)
- Badge rules, leaderboard and level computed on the server (CP15).
