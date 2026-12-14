# CP05 — Finance Domain Core (pure TS)

**Goal:** all money logic implemented and tested without any UI or network.

## Read first
- [02 Domain model → Money, invariants](../02-domain-model.md)
- [04 Design patterns → Value Object, Strategy](../04-design-patterns.md)
- [features/group-split.md](../features/group-split.md) (all)
- [features/budget.md](../features/budget.md) → definitions, domain function
- [09 Testing → Money & split, Settle-up, Budget](../09-testing-and-quality.md)

## Tasks
1. `src/domain/money.ts`: `Money`, `money()`, `add`, `subtract`, `negate`, `isZero`, `minorExponent(currency)`, `convert(money, rate, toCurrency)` with half-even rounding, `parseMinor(input, currency)`, `format(money, locale)`.
2. `finance/domain/split/`: `allocateLargestRemainder`, strategies `equal`, `exact`, `percent`, `shares`, registry `splitStrategies`.
3. `finance/domain/expense.ts`: `createExpense` factory enforcing invariants.
4. `finance/domain/balances.ts`: `computeBalances(members, expenses, settlements)`.
5. `finance/domain/settle-up.ts`: greedy suggestions.
6. `finance/domain/budget-summary.ts`: `computeBudgetSummary`.
7. Fixtures in `finance/domain/__fixtures__/` (reused later by database tests in CP14).
8. Build `MoneyText` and `MoneyInput` in `src/ui` with these functions.

## Acceptance criteria
- [ ] All money/split/settle-up/budget cases in doc 09 pass.
- [ ] Coverage of `src/domain` + `finance/domain` ≥ 90 % lines.
- [ ] No `parseFloat`, `toFixed`, or `Math.round` on money in `finance/`.

## Out of scope
UI screens (CP06–CP07).
