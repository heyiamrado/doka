# Feature — Group Expenses & Split

Context: `src/features/finance`. Requirements: FR-EXP-*, US-20..25.

## Expense creation pipeline

```
form input
  → parse amount to minor units (MoneyInput)
  → resolve fx rate (base ← currency, on spent_at date)
  → base_amount_minor = convert(amount, rate)
  → strategy = splitStrategies[method]
  → strategy.validate(base_amount_minor, input) → errors shown inline
  → shares = strategy.allocate(base_amount_minor, input)
  → createExpense(...) factory (id = newId(), invariants checked)
  → optimistic cache update + outbox 'expense.upsert'
```

Splitting is always done on the **base amount**, so balances are in one currency.

## Split strategies

Input types:

```ts
export type SplitInput =
  | { method: 'equal'; memberIds: string[] }
  | { method: 'exact'; amounts: Record<string, number> }
  | { method: 'percent'; percents: Record<string, number> }
  | { method: 'shares'; shares: Record<string, number> };
```

Note for `exact`: amounts are entered in the **expense currency** and converted per member using the same rate, then remainder-corrected so they sum to the base amount.

### Largest remainder allocation (used by equal / percent / shares)

```
weights w_i (equal: 1 each, percent: p_i, shares: s_i)
raw_i   = total × w_i / Σw
floor_i = floor(raw_i)
left    = total − Σ floor_i
give +1 to the `left` members with largest (raw_i − floor_i); ties broken by member id ascending
```

Guarantees Σ shares = total exactly, deterministic across devices and server.

### Validation

| Method | Rule |
|--------|------|
| equal | ≥ 1 member |
| exact | Σ amounts = amount (show "Remaining: $3.20" live) |
| percent | Σ = 100 (±0.01 tolerance), each ≥ 0 |
| shares | each ≥ 0, Σ > 0 |

The payer does **not** need to be in the split (e.g., paying for others).

## Balances

`balance(member) = paid − owed + settlementsSent − settlementsReceived`

Positive → the group owes this member. Computed by `member_balances` view (server) and by `computeBalances()` (client, for offline/optimistic). Both are tested on the same fixtures.

## Settle-up suggestions

Greedy creditor/debtor matching:

```
creditors = members with balance > 0 sorted desc
debtors   = members with balance < 0 sorted by |balance| desc
while both non-empty:
  c = creditors[0], d = debtors[0]
  x = min(c.balance, |d.balance|)
  emit transfer d → c of x
  c.balance -= x; d.balance += x
  drop any that reach 0, keep sorted
```

Produces at most n − 1 transfers and is optimal or near-optimal for typical group sizes (≤ 12). Deterministic tie-break by member id.

"Mark paid" creates a `Settlement` (through outbox), which brings both balances toward zero. Partial amounts allowed.

## Currency display

- Balances and settle-up always in base currency.
- Expense list shows original amount + base amount when they differ: `¥3,200 · $21.40`.
- Members may toggle a "show in my home currency" view (display-only conversion at today's rate, labelled "approx").

## Editing & deleting

- Creator or owner can edit; edits go through the same pipeline (same id, new `updated_at`).
- Delete is soft (`deleted_at`), with undo snackbar for 5 s.
- Editing an expense after a settlement is allowed; balances simply recompute.

## Receipts

Optional photo → compressed → `receipts/trips/<tripId>/<expenseId>.jpg` via outbox (`photo.upload`-like command `receipt.upload`).

## Acceptance criteria

- $100 equal among 3 → shares 33.34 / 33.33 / 33.33 and balances sum to 0.
- ¥10,000 at 0.0067 with base USD → $67.00, shares based on 6700.
- Balances [+50, −30, −20] → transfers: B→A 30, C→A 20.
- Offline: add 3 expenses, reopen app offline → still visible as pending; reconnect → synced, no duplicates.
- Viewer cannot add expenses.
