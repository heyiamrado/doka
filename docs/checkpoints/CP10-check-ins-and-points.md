# CP10 — Check-ins & Points (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** the check-in moment: pick a place, earn points, celebrate with Doka.

## Read first
- [features/check-ins-and-points.md](../features/check-ins-and-points.md) → flow, guard rules, points rules
- [04 Design patterns → Rule engine, Specification](../04-design-patterns.md)
- [07 UI/UX design system](../07-ui-ux-design-system.md)

## Tasks
1. Check-in sheet: today's stops first, then nearby demo places with distance; in-range and out-of-range states with reasons.
2. Success moment: haptic, `PointsBurst`, Doka cheer, points breakdown list (demo values).
3. Explore tab: nearby places list and map with quick check-in when a trip is active.
4. Check-in markers on the journey map.
5. Dev menu "Teleport to place" so every state can be designed at a desk.

## Acceptance criteria
- [ ] The success moment respects Reduce Motion.
- [ ] Every disabled reason has clear copy.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Build notes
- Position (`usePosition`): the Dev teleport if set, else the live walk head. No position means "Location unknown".
- Demo rules, small and tested in `gamification/domain`: `check-in-guard.ts` (trip on today, not within 6 h at the same place, position known, inside `place.radius`) and `points-rules.ts` (base by category, first visit +15, planned stop +10, on time ±30 min +5). Streak, group and explorer bonuses wait for the server rules in CP15.
- `localCheckIns` repository plays the server: it re-checks the guard, scores, saves and marks the planned stop `visit = arrived`. Errors carry the rejection key.
- A check-in during a live walk takes the walk's route time and the open session id, so it splits the route into a new leg and shows a sun flag on the journey map.
- Seeded day 1 check-ins carry points (Senso-ji 50, Skytree 55). Local DB v8.
- `PointsBurst` in `src/ui` (Reanimated spring + sparks, `useReducedMotion`).

## Later (backend phase)
- Check-in guard and points rules with fixtures, decided on the server (CP15, ADR-0005).
