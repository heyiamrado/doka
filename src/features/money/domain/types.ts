import type { SplitInput } from './split';

export type ExpenseCategory = 'food' | 'transport' | 'stay' | 'tickets' | 'shopping' | 'other';

export const expenseCategories: ExpenseCategory[] = [
  'food',
  'transport',
  'stay',
  'tickets',
  'shopping',
  'other',
];

export type SplitMethod = 'equal' | 'exact' | 'percent' | 'shares';

export type Expense = {
  id: string;
  tripId: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: string;
  rate: number;
  baseAmount: number;
  paidBy: string;
  stopId?: string;
  receipt?: string;
  spentAt: string;
  splitMethod: SplitMethod;
  updatedAt?: string;
};

export type Share = {
  id: string;
  expenseId: string;
  memberId: string;
  amount: number;
  raw?: number;
};

export type Settlement = {
  id: string;
  tripId: string;
  from: string;
  to: string;
  amount: number;
  settledAt: string;
};

export type BudgetCategory = {
  id: string;
  tripId: string;
  category: ExpenseCategory;
  limit?: number;
  extra: number;
};

export type ExpenseInput = {
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: string;
  paidBy: string;
  spentAt: string;
  split: SplitInput;
  receipt?: string;
  stopId?: string;
};
