# CP11 — Badges, Leaderboard, Summary & Replay (UI)

> **Update 2026-12-17:** badges and levels were removed (ADR-0012). Ignore the badge and level parts below; points stay.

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

## Build notes
- Rules in `gamification/domain`, all tested: `badges.ts` (catalogue + `earnedBy` for first steps / day explorer / collector), `levels.ts`, `leaderboard.ts` (`rankPlayers`).
- `localCheckIns.checkIn` now returns `{ checkIn, badges }` and saves new badges; `badges`, `seeBadge`, `mine` added. Local DB v10 with a `badges` table and friends' check-ins.
- Hooks: `useBadges`, `useSeeBadge`, `useLifetime`, `useLeaderboard`; journey `useTripWalks` (distance across recorded days).
- UI: `Medal`, `StatRow` in `src/ui` (StatRow replaces the journey stats layout). Screens: Points, badge sheet, Profile progress, Trip summary, Replay, Explore featured row.
- Also in this checkpoint: Explore shows featured places first and in the list (requested during CP11).
- Check-ins match the day's plan by place; unplanned ones can be added to the plan from the success sheet (`addToPlan`, `Stop.source = 'check-in'`, "Added from check-in" on the Plan tab).
- Task 6 (walk every screen on the phone, light and dark) is still to do; web preview checked Explore, Profile, Points, Summary, Replay and the badge celebration.

## Later (backend phase)
- Badge rules, leaderboard and level computed on the server (CP15).
