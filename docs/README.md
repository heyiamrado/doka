# TripWithDoka — Documentation Index

App name: **TripWithDoka**, with Doka the baby dragon as mascot. The project folder stays `~/projects/trip-planner`.

An Expo (React Native) app for planning and living a trip: itinerary and places, budget (expected vs actual), group expense splitting, a live journey map with route + photos per leg, and check-ins that earn points.

## How to use these docs

These docs are the single source of truth while coding. Work **checkpoint by checkpoint**:

1. Open [`PROGRESS.md`](./PROGRESS.md) and find the first checkpoint not marked done.
2. Open that checkpoint file in [`checkpoints/`](./checkpoints). It lists the docs to read first, the tasks, and the acceptance criteria.
3. Build only what that checkpoint asks for. Do not jump ahead.
4. When all acceptance criteria pass, tick the box in `PROGRESS.md` and add a one-line note.
5. If a decision changes, write a new ADR in [`adr/`](./adr) and update the affected doc. Never let code and docs disagree.

## Reading order

| # | Doc | What it answers |
|---|-----|-----------------|
| 00 | [Vision & scope](./00-vision-and-scope.md) | Why, for whom, what's in/out of v1 |
| 01 | [Requirements](./01-requirements.md) | User stories, functional + non-functional requirements |
| 02 | [Domain model](./02-domain-model.md) | Entities, relationships, invariants, state machines |
| 03 | [System architecture](./03-system-architecture.md) | Tech stack, layers, offline, sync, media, location |
| 04 | [Design patterns](./04-design-patterns.md) | Which patterns, where, and why |
| 05 | [Database schema](./05-database-schema.md) | Postgres/PostGIS tables, RLS, RPC functions |
| 06 | [Data flow & API](./06-data-flow-and-api.md) | Repositories, queries, mutations, realtime, offline outbox |
| 07 | [UI/UX & design system](./07-ui-ux-design-system.md) | Navigation map, screens, tokens, components |
| 08 | [Project structure & conventions](./08-project-structure-and-conventions.md) | Folders, naming, code rules |
| 09 | [Testing & quality](./09-testing-and-quality.md) | Test strategy, what must be tested |
| 10 | [Release & operations](./10-release-and-operations.md) | Environments, EAS builds, monitoring |
| 11 | [Frontend data model](./11-frontend-data-model.md) | Every stored table, field and device store today; input for the DB schema |

### Feature specs

| Feature | Doc |
|---------|-----|
| Trips, itinerary & places | [features/trips-and-itinerary.md](./features/trips-and-itinerary.md) |
| Budget: expected vs actual | [features/budget.md](./features/budget.md) |
| Group expenses & split | [features/group-split.md](./features/group-split.md) |
| Journey map, routes & photos | [features/journey-map.md](./features/journey-map.md) |
| Check-ins & points | [features/check-ins-and-points.md](./features/check-ins-and-points.md) |

### Build checkpoints

See [`checkpoints/`](./checkpoints) and [`PROGRESS.md`](./PROGRESS.md).

### Architecture decision records

See [`adr/`](./adr).
