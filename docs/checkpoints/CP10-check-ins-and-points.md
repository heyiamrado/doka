# CP10 — Check-ins & Points (UI + local rules)

**Goal:** GPS check-ins that split legs and award points with a breakdown. Local rules engine decides for now; server takes over in CP15.

## Read first
- [features/check-ins-and-points.md](../features/check-ins-and-points.md) → flow, guard rules, points rules
- [04 Design patterns → Rule engine, Specification](../04-design-patterns.md)

## Tasks
1. Domain + tests: `check-in-guard.ts`, `points-rules.ts`, `__fixtures__/points-cases.json`.
2. `CheckInRepository` local: validates with the guard, writes check-in + points ledger entries.
3. Check-in sheet: today's stops first, then nearby places (MockPlacesProvider by distance), in-range state, disabled reasons.
4. Success moment: haptic, `PointsBurst`, breakdown list; rejection reasons.
5. Explore tab: nearby places with quick check-in when a trip is active.
6. Check-in markers on the journey map; legs split at check-ins.
7. Dev menu: "Teleport to place" to test check-ins at a desk.

## Acceptance criteria
- [ ] Planned museum, on time, first visit, streak day 2 → 60 pts with breakdown.
- [ ] Second check-in at same place within 6 h → `duplicate`.
- [ ] All fixture cases pass.

## Out of scope
Server validation, anti-cheat (CP15).
