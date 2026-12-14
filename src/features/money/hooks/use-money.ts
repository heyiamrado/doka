import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import type { BudgetInput, Removed } from '../data/money-repository';
import type { Transfer } from '../domain/balances';
import type { ExpenseInput } from '../domain/types';

const { money } = repositories;

const moneyQuery = <T>(tripId: string, name: string, run: () => Promise<T>) => ({
  queryKey: [...tripKeys.money(tripId), name],
  queryFn: run,
});

export const useExpenses = (tripId: string) =>
  useQuery(moneyQuery(tripId, 'expenses', () => money.expenses(tripId)));

export const useShares = (tripId: string) =>
  useQuery(moneyQuery(tripId, 'shares', () => money.shares(tripId)));

export const useSettlements = (tripId: string) =>
  useQuery(moneyQuery(tripId, 'settlements', () => money.settlements(tripId)));

export const useBalances = (tripId: string) =>
  useQuery(moneyQuery(tripId, 'balances', () => money.balances(tripId)));

export const useTransfers = (tripId: string) =>
  useQuery(moneyQuery(tripId, 'transfers', () => money.transfers(tripId)));

export function useExpense(tripId: string, id: string) {
  const expenses = useExpenses(tripId);
  return { ...expenses, data: expenses.data?.find((expense) => expense.id === id) };
}

function useMoneyMutation<T, R>(tripId: string, run: (input: T) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () => client.invalidateQueries({ queryKey: tripKeys.money(tripId) }),
  });
}

export const useSaveExpense = (tripId: string) =>
  useMoneyMutation(tripId, ({ input, id }: { input: ExpenseInput; id?: string }) =>
    money.saveExpense(tripId, input, id),
  );

export const useRemoveExpense = (tripId: string) =>
  useMoneyMutation(tripId, (id: string) => money.removeExpense(id));

export const useRestoreExpense = (tripId: string) =>
  useMoneyMutation(tripId, (removed: Removed) => money.restoreExpense(removed));

export const useSettle = (tripId: string) =>
  useMoneyMutation(tripId, (transfer: Transfer) => money.settle(tripId, transfer));

export const useBudgets = (tripId: string) =>
  useQuery(moneyQuery(tripId, 'budgets', () => money.budgets(tripId)));

export function useSaveBudget(tripId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: BudgetInput) => money.saveBudget(tripId, input),
    onSettled: () => client.invalidateQueries({ queryKey: tripKeys.detail(tripId) }),
  });
}
