# ADR-0007 — UI/UX first in Phase A

- Status: Accepted (refines [ADR-0006](./0006-frontend-first-local-repositories.md))
- Date: 2026-12-14

## Context
The product owner wants Phase A to design and build the mobile experience. The backend, and the business logic that must be authoritative there, will be built later.

## Decision
- CP03–CP11 are UI/UX checkpoints: finished screens, flows, motion and states on the seeded demo data from CP02.
- Screens still read and write through hooks → repositories, so the backend can replace the local store without touching screens.
- Local writes are kept simple: enough for the UI to react (a new stop appears, an expense shows in the feed).
- Domain engines, device services and their test suites move to Phase B:

| Moved | To |
|-------|----|
| Trip state machine, `DateRange`, `createTrip` rules, fractional positions, places provider | CP13 |
| Money engine (conversion, rounding, split strategies, balances, settle-up, budget summary), FX rates | CP14 |
| GPS (`expo-location`), track filtering and leg building, photo EXIF / compression / storage, check-in guard, points and badge rules, leaderboard | CP15 |
| Budget push notifications | CP16 |

## Consequences
- Phase A gets to a clickable, complete-feeling app much sooner.
- Numbers shown in Phase A (balances, points, distances) come from demo data and simple display maths; they are not the final rules.
- Phase B checkpoints grow: each lists what it picks up from Phase A.

## Alternatives considered
- Keep domain engines in Phase A (ADR-0006 as written): slower path to a usable UI, and the rules may move server-side anyway.
