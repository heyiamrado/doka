# CP07 — Budget Dashboard & Alerts (UI)

**Goal:** expected vs actual everywhere it matters, with threshold alerts.

## Read first
- [features/budget.md](../features/budget.md) (all)
- [07 UI → Trip → Budget](../07-ui-ux-design-system.md)

## Tasks
1. `BudgetRepository` local (categories, total, upsert category).
2. `useTripBudget(tripId)` using `computeBudgetSummary`.
3. Budget tab: `BudgetRing`, category rows with variance chips, per-day bars (expected ghost + actual), tap category → filtered expenses.
4. Edit budget sheet (total, limits, planned extras, unallocated).
5. Plan tab stop rows show `actual / expected` pill.
6. Alerts: `expo-notifications` local notification + toast, deduped per trip/category/threshold; per-trip toggle.

## Acceptance criteria
- [ ] All acceptance criteria in `features/budget.md` pass.
- [ ] Colour is never the only indicator of state.

## Out of scope
Charts library — bars are plain Views.
