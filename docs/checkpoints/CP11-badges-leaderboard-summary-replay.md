# CP11 — Badges, Leaderboard, Trip Summary & Replay (UI)

**Goal:** the reward and memory layer. Completes Phase A: a fully usable app on local data.

## Read first
- [features/check-ins-and-points.md](../features/check-ins-and-points.md) → badges, leaderboard
- [features/journey-map.md](../features/journey-map.md) → replay
- [features/trips-and-itinerary.md](../features/trips-and-itinerary.md) → trip status

## Tasks
1. Domain + tests: badge specifications, `computeLeaderboard`, level formula.
2. Points tab: leaderboard (seeded friends have points), my check-in timeline, trip badges.
3. Profile: lifetime points, level, badges grid (locked = greyed with criteria).
4. Trip summary on completion: spend vs budget, top categories, distance, check-ins, badges, photo highlights, settle-up CTA.
5. Replay screen (Reanimated progress, photo pop-ups, speed controls).
6. Phase A review: walk every screen on the phone in light and dark mode; fix loading/empty/error states.

## Acceptance criteria
- [ ] Earning a badge shows a one-time celebration and appears in profile.
- [ ] Replay criterion in `features/journey-map.md` passes.
- [ ] Every route in doc 07 is implemented with real local data.

## Out of scope
Multi-device realtime (CP15).
