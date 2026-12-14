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

## Build notes
- `computeBudget` exists now in a small tested form (`src/features/money/domain/budget.ts`); CP14 adds server totals and time zones. States: none, ok < 80 %, warning 80–100 %, over > 100 %.
- `BudgetCategory` gained `extra` (planned costs that are not stops) and `limit` became optional; local DB schema v4 reseeds.
- Stops map to expense categories by place category: food → Food, shopping → Shopping, other → Other, everything else → Tickets.
- Expenses can link to a planned stop of the same day (optional chips in the expense form) to feed the stop pill.
- Alerts remember the highest state reached per trip / category in a persisted store (`src/lib/budget-alerts.ts`), watched from the trip sections layout.
- Routes: `trip/[tripId]/budget-edit` (modal) and `trip/[tripId]/category/[category]` (push), to avoid clashing with the Budget section path.

## Later (backend phase)
- `computeBudgetSummary` with tests and server totals (CP14).
- Push / local notifications for budget alerts (CP16).
