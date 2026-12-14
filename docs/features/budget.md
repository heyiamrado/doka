# Feature — Budget: Expected vs Actual

Context: `src/features/finance`. Requirements: FR-BUD-*, US-10..12.

## Definitions

| Term | Formula |
|------|---------|
| Expected (category) | Σ `stops.expected_cost_minor` where stop.category = c  +  `budget_categories.planned_extra_minor` (things not tied to a stop, e.g. hotel, flights) |
| Expected (trip) | Σ expected over categories |
| Actual (category) | Σ `expenses.base_amount_minor` where category = c and not deleted |
| Variance | Actual − Expected (positive = overspent) |
| Limit | `budget_categories.limit_minor` (optional); trip `budget_total_minor` (optional) |
| Used % | Actual ÷ (Limit ?? Expected) |

Per-stop: Expected = stop.expected_cost; Actual = Σ expenses with `stop_id` = stop.
Per-day: by `spent_at` date in trip timezone (expected by stop's day).

## Domain function

```ts
export type BudgetSummary = {
  total: { expected: Money; actual: Money; limit?: Money; usedRatio: number; state: BudgetState };
  categories: Array<{ key: string; label: string; expected: Money; actual: Money; limit?: Money; variance: Money; usedRatio: number; state: BudgetState }>;
  days: Array<{ date: string; expected: Money; actual: Money }>;
  stops: Record<string, { expected: Money; actual: Money; variance: Money }>;
};

export type BudgetState = 'none' | 'ok' | 'warning' | 'over';

export function computeBudgetSummary(input: { categories: BudgetCategory[]; stops: Stop[]; expenses: Expense[]; baseCurrency: CurrencyCode; tripTimeZone: string }): BudgetSummary;
```

State: `none` if no limit and no expected; `ok` < 0.8; `warning` 0.8–1.0; `over` > 1.0.

Computed on the client from cached queries (fast, works offline). No server-side budget view needed in v1.

## Alerts

- After each expense save, compare previous vs new state per category and total.
- Crossing into `warning` or `over` → local notification + in-app toast, once per (trip, category, threshold); remembered in SQLite `budget_alerts_sent`.
- User can disable alerts per trip in trip settings.

## Default categories

| key | label | icon (chunky SVG, `src/screens/money/category-icon.tsx`) |
|-----|-------|------|
| food | Food | bowl with chopsticks |
| transport | Transport | bus |
| stay | Stay | bed |
| tickets | Tickets | ticket |
| shopping | Shopping | bag |
| other | Other | sparkle |

The same six keys are the expense categories, so budget rows and expenses line up one to one.

Users can rename or add categories; `key` is immutable after creation.

## UI

See doc 07 → Trip → Budget. Additional:
- Each stop row in the Plan tab shows a small `actual / expected` pill once any expense links to it.
- Edit budget sheet: total + per-category limits + planned extras; shows "unallocated" = total − Σ limits.

## Acceptance criteria

- With expected 100, actual 85 → state `warning`, variance −15.
- Linking an expense to a stop updates that stop's pill and the category row.
- Changing an expense currency recalculates base amount with the stored rate of the new pair.
- Alert fires once when crossing 80 % and once at 100 %; not again on further expenses.
