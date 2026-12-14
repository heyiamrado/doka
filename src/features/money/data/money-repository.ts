import type { Balance, Transfer } from '../domain/balances';
import type {
  BudgetCategory,
  Expense,
  ExpenseCategory,
  ExpenseInput,
  Settlement,
  Share,
} from '../domain/types';

export type BudgetInput = {
  total?: number;
  rows: { category: ExpenseCategory; limit?: number; extra: number }[];
};

export type Removed = { expense: Expense; shares: Share[] };

export type MoneyRepository = {
  expenses(tripId: string): Promise<Expense[]>;
  shares(tripId: string): Promise<Share[]>;
  settlements(tripId: string): Promise<Settlement[]>;
  balances(tripId: string): Promise<Balance[]>;
  transfers(tripId: string): Promise<Transfer[]>;
  saveExpense(tripId: string, input: ExpenseInput, id?: string): Promise<Expense>;
  removeExpense(id: string): Promise<Removed>;
  restoreExpense(removed: Removed): Promise<void>;
  settle(tripId: string, transfer: Transfer): Promise<Settlement>;
  budgets(tripId: string): Promise<BudgetCategory[]>;
  saveBudget(tripId: string, input: BudgetInput): Promise<void>;
};
