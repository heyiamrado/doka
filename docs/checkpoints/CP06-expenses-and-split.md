# CP06 — Expenses & Split (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** log an expense in a few taps, see who owes whom, and settle up, on demo data.

## Read first
- [features/group-split.md](../features/group-split.md) (all)
- [07 UI → Trip → Split, Add expense](../07-ui-ux-design-system.md)


## Tasks
1. Split tab: summary card ("You are owed" / "You owe"), member balance rows with avatars, expense feed grouped by day.
2. Add / edit expense sheet: amount keypad first, currency pill, category chips, paid by, split with (avatar toggles), split method segmented control (equal / exact / percent / shares) with a live "Each pays" / "Remaining" line.
3. Receipt photo: pick or take with `expo-image-picker`, shown as a thumbnail.
4. Expense detail screen; delete with undo toast.
5. Settle-up sheet: suggested payments from the demo data, "Mark paid" with a Doka cheer.

## Acceptance criteria
- [ ] Logging an equal-split expense takes at most 3 taps after typing the amount.
- [ ] Feed, balances and settle-up update immediately after saving.
- [ ] Every state (empty, loading, error) is designed.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Build notes
- Split, balance and settle-up maths exist in a small, tested form now (`src/features/money/domain/split.ts`, `balances.ts`): largest-remainder allocation, balances, greedy transfers. The repository (`local-money-repository.ts`) plays the server: it validates the split, converts with fixed demo rates (`src/lib/local-db/rates.ts`) and allocates shares on the base amount. CP14 adds half-even FX, live rates and server validation.
- The add / edit expense screen is a modal (`expense/new`, `?expenseId=` to edit); expense detail is a pushed screen; settle up stays a form sheet.
- Delete has no confirmation; Undo restores the expense with its shares.
- Fixed: switching trip sections lost the `tripId` param (only the first tab worked); the section bar now navigates to `/trip/<id>/<section>`.
- Currency order everywhere: USD, then KHR (user request).

## Later (backend phase)
- Exact split allocation, balance and settle-up maths with tests, and server-side validation (CP14).
- Offline outbox for expenses (CP14).
