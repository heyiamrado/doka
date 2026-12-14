# CP06 — Expenses & Group Split (UI)

**Goal:** log expenses in any currency, split four ways, see balances and settle up.

## Read first
- [features/group-split.md](../features/group-split.md) (all)
- [07 UI → Trip → Split, Add expense](../07-ui-ux-design-system.md)

## Tasks
1. `ExpenseRepository` local implementation (list, upsert with shares, soft delete, settlements).
2. `FxRepository` local: static rate table for ~15 currencies in `src/lib/fx/static-rates.ts` (real rates in CP14).
3. Hooks: `useExpenses`, `useSaveExpense` (pipeline from feature doc), `useDeleteExpense` (soft + undo), `useBalances` (`computeBalances`), `useSettleUp`, `useRecordSettlement`.
4. Split tab: summary card ("You are owed / you owe"), member balances, expense feed grouped by day.
5. Add/Edit expense sheet: amount keypad first, currency pill, category chips, paid by, split with, split method segmented control → dynamic editor with live "Remaining" / "Each pays", link to stop, receipt photo (`expo-image-picker`, stored locally).
6. Expense detail; settle-up sheet with "Mark paid".

## Acceptance criteria
- [ ] All acceptance criteria in `features/group-split.md` pass (offline items are trivially true while local).
- [ ] Logging an expense takes ≤ 3 taps after typing the amount.
- [ ] Balances always sum to zero.

## Out of scope
Sync, real FX (CP14).
