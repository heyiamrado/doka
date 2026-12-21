# Feature — Check-ins, Points & Badges

> **Update 2026-12-17:** badges and levels were removed (ADR-0012). Ignore the badge and level parts below; points stay.

Context: `src/features/gamification`. Requirements: FR-CHK-*, US-40..43.

## Check-in flow

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant G as CheckInGuard (domain)
  participant O as Outbox
  participant R as check_in RPC
  U->>A: Open check-in sheet
  A->>A: getCurrentPosition(High accuracy)
  A->>A: list candidates: today's planned stops + nearby places
  U->>A: Tap "Check in" on a place
  A->>G: canCheckIn(position, place, history, trip)
  alt allowed
    A->>A: optimistic: status pending, preview points (TS rules)
    A->>O: enqueue checkin.create
    O->>R: check_in(dto)
    R-->>O: verified + points + badges
    O->>A: update cache, show PointsBurst + haptic
  else blocked
    A-->>U: reason ("Too far: 320 m", "Already checked in 2 h ago")
  end
```

Offline check-ins stay `pending` with a preview of points (shown greyed). Server decides final status; if rejected, the user sees a notice with the reason and the preview points disappear.

## Phase A (built in CP10–CP11)

The app runs a subset on the local repository: guard `trip_not_active`, `duplicate`, `no_position` (stands in for accuracy / mock checks), `too_far` (radius only); points `base`, `first_visit`, `planned_stop`, `on_time`. Check-ins are accepted or refused at once (no `pending`). See [CP10 build notes](../checkpoints/CP10-check-ins-and-points.md). CP11 adds badges (`first_steps`, `day_explorer`, `trip_collector` awarded locally; the rest seeded or locked), the trip leaderboard and lifetime level, all computed on the device from the demo data.

## Guard rules (client and server)

| Rule | Condition to pass | Rejection reason |
|------|-------------------|------------------|
| tripActive | trip.status = active | `trip_not_active` |
| notMocked | !location.mocked | `mocked_location` |
| accurateEnough | accuracy ≤ 75 m | `low_accuracy` |
| withinRadius | distance ≤ place.radius_m + min(accuracy, 50) | `too_far` |
| notDuplicate | no verified check-in for same user + place in last 6 h | `duplicate` |
| timeSane | checked_in_at within [now − 72 h, now + 5 min] (server) | `bad_timestamp` |

Server additionally checks, for offline check-ins, that the user's track points around `checked_in_at` (±15 min, if any exist) are within 1 km of the place.

## Points rules

| key | Points | When |
|-----|--------|------|
| `base` | by category: landmark 20, museum 20, nature 25, viewpoint 25, food 10, shopping 5, other 10 | every verified check-in |
| `first_visit` | +15 | user's first ever verified check-in at this place |
| `planned_stop` | +10 | check-in matches a stop on today's itinerary |
| `on_time` | +5 | planned stop and within ±30 min of planned time |
| `streak` | +5 × min(streakDays, 5) | first check-in of a day, where streakDays = consecutive trip days with ≥ 1 check-in |
| `group` | +10 | another member verified at same place within 30 min (both get it; earlier one via a follow-up ledger row) |
| `explorer` | +1 per km, max 20 | awarded at session end from leg distance |

Total for one check-in is the sum of its rules. The ledger stores one row per rule for transparency (shown as breakdown).

Rules live in:
- `src/features/gamification/domain/points-rules.ts` (preview)
- SQL in `check_in` RPC (authoritative)
- Shared fixture `src/features/gamification/domain/__fixtures__/points-cases.json` used by both Jest and pgTAP.

## Badges

| key | Title | Criteria |
|-----|-------|----------|
| `first_steps` | First steps | 1st verified check-in ever |
| `day_explorer` | Day explorer | 5 check-ins in one day |
| `trip_collector` | Collector | 10 check-ins in one trip |
| `globetrotter` | Globetrotter | check-ins in 3 different countries (lifetime) |
| `marathon` | Marathon | 42 km recorded in one trip |
| `budget_hero` | Budget hero | trip completed with actual ≤ budget total |
| `squad_goals` | Squad goals | group check-in with ≥ 3 members |
| `all_square` | All square | trip completed with all balances = 0 |

Badges are Specifications evaluated server-side after relevant events (check-in verified, session ended, trip completed). Each badge earned once per user (lifetime).

## Leaderboard

`trip_leaderboard(trip_id)` → rank by points in this trip, tie-break by earliest last check-in. Updated via realtime invalidation on `check_ins` changes.

Profile shows lifetime points (Σ ledger), level = floor(sqrt(points / 50)) + 1, and badges grid (locked ones greyed with criteria).

## Anti-cheat summary

As built (CP15 step 1, 2026-12-21): `PUT /api/v1/trips/:tripId/check-ins/:id` scores on the server (`server/src/points.ts`); both sides run the shared `docs/features/points-cases.json`. The server refuses Android mock locations (`mocked_location`), times in the future or a local time more than 14 h from the real one (`bad_time`), a local date outside the trip (`trip_not_active`), distance beyond the place radius (`too_far`), and a check-in within 6 hours of another at the same place, before or after (`duplicate`). A viewer's check-in scores points but doesn't mark the shared stop arrived. At most 30 check-in attempts per person an hour (CP16, 429 `rate_limited`, shown in Sync issues). Not built yet: accuracy thresholds and track-point corroboration.


- Server is the only writer of `points_ledger` and `user_badges`.
- Mock-location flag (Android) and accuracy thresholds.
- Duplicate window and timestamp sanity.
- Track-point corroboration for offline check-ins.
- Rate limit: max 30 check-in attempts per user per hour.

Points are for fun within friend groups; we deliberately avoid heavier measures (device attestation) in v1.

## Acceptance criteria

- Standing at a planned museum on time, first visit, day 2 of a streak → 20 + 15 + 10 + 5 + 10 = 60 pts with breakdown.
- Trying again 1 h later → `duplicate`.
- Using a mock-location app on Android → `mocked_location`.
- Two members checking in within 30 min both get the `group` bonus.
- Leaderboard updates on the other member's phone within 2 s.
