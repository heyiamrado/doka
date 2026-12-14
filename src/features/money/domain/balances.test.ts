import { balances, transfers } from './balances';
import type { Expense, Share } from './types';

const expense = (id: string, paidBy: string, amount: number): Expense => ({
  id,
  tripId: 't',
  title: id,
  category: 'food',
  amount,
  currency: 'USD',
  rate: 1,
  baseAmount: amount,
  paidBy,
  spentAt: '2027-01-01T10:00:00',
  splitMethod: 'equal',
});

const share = (expenseId: string, memberId: string, amount: number): Share => ({
  id: `${expenseId}-${memberId}`,
  expenseId,
  memberId,
  amount,
});

describe('balances', () => {
  it('sums to zero and counts settlements', () => {
    const list = balances(
      ['a', 'b', 'c'],
      [expense('x', 'a', 9000)],
      [share('x', 'a', 3000), share('x', 'b', 3000), share('x', 'c', 3000)],
      [{ id: 's', tripId: 't', from: 'b', to: 'a', amount: 1000, settledAt: '' }],
    );
    expect(list.map((item) => item.balance)).toEqual([5000, -2000, -3000]);
    expect(list.reduce((sum, item) => sum + item.balance, 0)).toBe(0);
  });
});

describe('transfers', () => {
  it('pays the biggest creditor first', () => {
    const list = [
      { memberId: 'A', paid: 0, owed: 0, balance: 50 },
      { memberId: 'B', paid: 0, owed: 0, balance: -30 },
      { memberId: 'C', paid: 0, owed: 0, balance: -20 },
    ];
    expect(transfers(list)).toEqual([
      { from: 'B', to: 'A', amount: 30 },
      { from: 'C', to: 'A', amount: 20 },
    ]);
  });
});
