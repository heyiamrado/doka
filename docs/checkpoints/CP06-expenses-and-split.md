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

## Later (backend phase)
- Exact split allocation, balance and settle-up maths with tests, and server-side validation (CP14).
- Offline outbox for expenses (CP14).
