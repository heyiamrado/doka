import type { Stop } from '@/features/planning/domain/types';

import { budgetState, computeBudget } from './budget';
import type { Expense } from './types';

const stop = (id: string, dayId: string, placeId: string, expectedCost: number): Stop => ({
  id,
  tripId: 't',
  dayId,
  placeId,
  position: 'a0',
  expectedCost,
});

const expense = (
  id: string,
  category: Expense['category'],
  amount: number,
  spentAt: string,
  stopId?: string,
): Expense => ({
  id,
  tripId: 't',
  title: id,
  category,
  amount,
  currency: 'USD',
  rate: 1,
  baseAmount: amount,
  paidBy: 'a',
  stopId,
  spentAt,
  splitMethod: 'equal',
});

const places: Record<string, 'museum' | 'food'> = { louvre: 'museum', cafe: 'food' };

describe('budgetState', () => {
  it('uses 80 % and 100 % thresholds', () => {
    expect(budgetState(85, 100)).toBe('warning');
    expect(budgetState(79, 100)).toBe('ok');
    expect(budgetState(100, 100)).toBe('warning');
    expect(budgetState(101, 100)).toBe('over');
    expect(budgetState(0, 0)).toBe('none');
  });
});

describe('computeBudget', () => {
  const summary = computeBudget({
    budgets: [{ id: 'b', tripId: 't', category: 'food', extra: 50 }],
    days: [
      { id: 'd1', tripId: 't', date: '2027-01-01' },
      { id: 'd2', tripId: 't', date: '2027-01-02' },
    ],
    stops: [stop('s1', 'd1', 'louvre', 2000), stop('s2', 'd2', 'cafe', 50)],
    placeCategory: (id) => places[id],
    expenses: [
      expense('e1', 'tickets', 2200, '2027-01-01T10:00:00', 's1'),
      expense('e2', 'food', 85, '2027-01-02T12:00:00'),
    ],
  });

  it('reads expected from stops plus extras and actual from expenses', () => {
    const food = summary.categories.find((item) => item.category === 'food');
    expect(food).toMatchObject({ expected: 100, actual: 85, variance: -15, state: 'warning' });
    const tickets = summary.categories.find((item) => item.category === 'tickets');
    expect(tickets).toMatchObject({ expected: 2000, actual: 2200, state: 'over' });
  });

  it('totals per day and per stop', () => {
    expect(summary.days).toEqual([
      { dayId: 'd1', date: '2027-01-01', expected: 2000, actual: 2200 },
      { dayId: 'd2', date: '2027-01-02', expected: 50, actual: 85 },
    ]);
    expect(summary.stops.s1).toEqual({ expected: 2000, actual: 2200 });
  });

  it('marks a trip without plans or limits as none', () => {
    const empty = computeBudget({
      budgets: [],
      days: [],
      stops: [],
      placeCategory: () => undefined,
      expenses: [],
    });
    expect(empty.total.state).toBe('none');
  });
});
