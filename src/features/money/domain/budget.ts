import type { Day, PlaceCategory, Stop } from '@/features/planning/domain/types';

import type { BudgetCategory, Expense, ExpenseCategory } from './types';
import { expenseCategories } from './types';

export type BudgetState = 'none' | 'ok' | 'warning' | 'over';

export type BudgetLine = {
  expected: number;
  actual: number;
  limit?: number;
  variance: number;
  ratio: number;
  state: BudgetState;
};

export type BudgetSummary = {
  total: BudgetLine;
  categories: (BudgetLine & { category: ExpenseCategory })[];
  days: { dayId: string; date: string; expected: number; actual: number }[];
  stops: Record<string, { expected: number; actual: number }>;
};

type Input = {
  limit?: number;
  budgets: BudgetCategory[];
  days: Day[];
  stops: Stop[];
  placeCategory: (placeId: string) => PlaceCategory | undefined;
  expenses: Expense[];
};

const fromPlace: Partial<Record<PlaceCategory, ExpenseCategory>> = {
  food: 'food',
  shopping: 'shopping',
  other: 'other',
};

export const stopCategory = (category?: PlaceCategory): ExpenseCategory =>
  (category && fromPlace[category]) ?? 'tickets';

export const budgetState = (actual: number, base: number): BudgetState => {
  if (base <= 0) return actual > 0 ? 'over' : 'none';
  const ratio = actual / base;
  return ratio > 1 ? 'over' : ratio >= 0.8 ? 'warning' : 'ok';
};

const line = (expected: number, actual: number, limit?: number): BudgetLine => {
  const base = limit ?? expected;
  const hasBase = base > 0;
  return {
    expected,
    actual,
    limit,
    variance: actual - base,
    ratio: hasBase ? actual / base : 0,
    state: hasBase ? budgetState(actual, base) : 'none',
  };
};

const sum = <T>(items: T[], value: (item: T) => number) =>
  items.reduce((total, item) => total + value(item), 0);

export function computeBudget({
  limit,
  budgets,
  days,
  stops,
  placeCategory,
  expenses,
}: Input): BudgetSummary {
  const categories = expenseCategories.map((category) => {
    const budget = budgets.find((item) => item.category === category);
    const planned = sum(
      stops.filter((stop) => stopCategory(placeCategory(stop.placeId)) === category),
      (stop) => stop.expectedCost,
    );
    const spent = sum(
      expenses.filter((expense) => expense.category === category),
      (expense) => expense.baseAmount,
    );
    return { category, ...line(planned + (budget?.extra ?? 0), spent, budget?.limit) };
  });

  const stopTotals = Object.fromEntries(
    stops.map((stop) => [
      stop.id,
      {
        expected: stop.expectedCost,
        actual: sum(
          expenses.filter((expense) => expense.stopId === stop.id),
          (expense) => expense.baseAmount,
        ),
      },
    ]),
  );

  return {
    total: line(
      sum(categories, (item) => item.expected),
      sum(expenses, (expense) => expense.baseAmount),
      limit,
    ),
    categories,
    days: days.map((day) => ({
      dayId: day.id,
      date: day.date,
      expected: sum(
        stops.filter((stop) => stop.dayId === day.id),
        (stop) => stop.expectedCost,
      ),
      actual: sum(
        expenses.filter((expense) => expense.spentAt.startsWith(day.date)),
        (expense) => expense.baseAmount,
      ),
    })),
    stops: stopTotals,
  };
}
