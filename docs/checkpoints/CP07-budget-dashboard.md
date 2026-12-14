# CP07 — Budget (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** expected vs actual spend at a glance.

## Read first
- [features/budget.md](../features/budget.md) (all)
- [07 UI → Trip → Budget](../07-ui-ux-design-system.md)


## Tasks
1. `BudgetRing` (animated) with spent / budget and days left.
2. Category rows with progress bars and variance chips; tap a category to see its expenses.
3. Per-day bars: expected as a ghost bar, actual filled.
4. Edit budget sheet: total, per-category limits, unallocated remainder.
5. Plan tab stop rows show an `actual / expected` pill.
6. In-app toast with Doka when a category passes 80 % / 100 %.

## Acceptance criteria
- [ ] Colour is never the only indicator of state (labels and icons too).
- [ ] Over-budget, on-track and no-budget trips each look intentional.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Later (backend phase)
- `computeBudgetSummary` with tests and server totals (CP14).
- Push / local notifications for budget alerts (CP16).
