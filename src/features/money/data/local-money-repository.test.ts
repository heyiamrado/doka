import { resetToSeed } from '@/lib/local-db';

import { localMoney } from './local-money-repository';

const everyone = ['member-kampot-jane', 'member-kampot-dara', 'member-kampot-mina'];
const input = {
  title: 'Dinner',
  category: 'food' as const,
  amount: 9000,
  currency: 'USD',
  paidBy: 'member-kampot-dara',
  spentAt: '2030-01-01T19:00:00',
  split: { method: 'equal' as const, memberIds: everyone },
};

const total = async () =>
  (await localMoney.balances('trip-kampot')).reduce((sum, item) => sum + item.balance, 0);

describe('localMoney', () => {
  beforeEach(() => resetToSeed());

  it('keeps seeded balances at zero overall', async () => {
    expect(await total()).toBe(0);
  });

  it('saves an equal expense and moves balances', async () => {
    const before = (await localMoney.balances('trip-kampot')).find(
      (item) => item.memberId === 'member-kampot-dara',
    );
    await localMoney.saveExpense('trip-kampot', input);
    const after = (await localMoney.balances('trip-kampot')).find(
      (item) => item.memberId === 'member-kampot-dara',
    );
    expect((after?.balance ?? 0) - (before?.balance ?? 0)).toBe(6000);
    expect(await total()).toBe(0);
  });

  it('converts a foreign expense into the trip currency', async () => {
    const expense = await localMoney.saveExpense('trip-kampot', { ...input, amount: 41000, currency: 'KHR' });
    expect(expense.baseAmount).toBe(1000);
    const shares = (await localMoney.shares('trip-kampot')).filter((share) => share.expenseId === expense.id);
    expect(shares.reduce((sum, share) => sum + share.amount, 0)).toBe(1000);
  });

  it('rejects a split that does not add up', async () => {
    await expect(
      localMoney.saveExpense('trip-kampot', { ...input, split: { method: 'exact', amounts: { a: 100 } } }),
    ).rejects.toThrow('does not add up');
  });

  it('removes and restores an expense with its shares', async () => {
    const removed = await localMoney.removeExpense('expense-kampot-amok');
    expect((await localMoney.expenses('trip-kampot')).map((item) => item.id)).not.toContain(
      'expense-kampot-amok',
    );
    await localMoney.restoreExpense(removed);
    expect(
      (await localMoney.shares('trip-kampot')).filter((share) => share.expenseId === 'expense-kampot-amok'),
    ).toHaveLength(3);
  });

  it('settles every suggested transfer to zero', async () => {
    for (const transfer of await localMoney.transfers('trip-kampot'))
      await localMoney.settle('trip-kampot', transfer);
    expect(await localMoney.transfers('trip-kampot')).toEqual([]);
    expect((await localMoney.balances('trip-kampot')).every((item) => item.balance === 0)).toBe(true);
  });

  it('saves a trip total and category limits', async () => {
    await localMoney.saveBudget('trip-paris', {
      total: 200000,
      rows: [{ category: 'food', limit: 50000, extra: 0 }],
    });
    expect(await localMoney.budgets('trip-paris')).toEqual([
      { id: 'budget-trip-paris-food', tripId: 'trip-paris', category: 'food', limit: 50000, extra: 0 },
    ]);
  });
});
