import { resetToSeed } from '@/lib/local-db';

import { localMoney } from './local-money-repository';

const everyone = ['member-tokyo-jane', 'member-tokyo-dara', 'member-tokyo-mina'];
const input = {
  title: 'Dinner',
  category: 'food' as const,
  amount: 9000,
  currency: 'JPY',
  paidBy: 'member-tokyo-dara',
  spentAt: '2030-01-01T19:00:00',
  split: { method: 'equal' as const, memberIds: everyone },
};

const total = async () =>
  (await localMoney.balances('trip-tokyo')).reduce((sum, item) => sum + item.balance, 0);

describe('localMoney', () => {
  beforeEach(() => resetToSeed());

  it('keeps seeded balances at zero overall', async () => {
    expect(await total()).toBe(0);
  });

  it('saves an equal expense and moves balances', async () => {
    const before = (await localMoney.balances('trip-tokyo')).find(
      (item) => item.memberId === 'member-tokyo-dara',
    );
    await localMoney.saveExpense('trip-tokyo', input);
    const after = (await localMoney.balances('trip-tokyo')).find(
      (item) => item.memberId === 'member-tokyo-dara',
    );
    expect((after?.balance ?? 0) - (before?.balance ?? 0)).toBe(6000);
    expect(await total()).toBe(0);
  });

  it('converts a foreign expense into the trip currency', async () => {
    const expense = await localMoney.saveExpense('trip-tokyo', { ...input, amount: 1000, currency: 'USD' });
    expect(expense.baseAmount).toBe(1500);
    const shares = (await localMoney.shares('trip-tokyo')).filter((share) => share.expenseId === expense.id);
    expect(shares.reduce((sum, share) => sum + share.amount, 0)).toBe(1500);
  });

  it('rejects a split that does not add up', async () => {
    await expect(
      localMoney.saveExpense('trip-tokyo', { ...input, split: { method: 'exact', amounts: { a: 100 } } }),
    ).rejects.toThrow('does not add up');
  });

  it('removes and restores an expense with its shares', async () => {
    const removed = await localMoney.removeExpense('expense-tokyo-ramen');
    expect((await localMoney.expenses('trip-tokyo')).map((item) => item.id)).not.toContain(
      'expense-tokyo-ramen',
    );
    await localMoney.restoreExpense(removed);
    expect(
      (await localMoney.shares('trip-tokyo')).filter((share) => share.expenseId === 'expense-tokyo-ramen'),
    ).toHaveLength(3);
  });

  it('settles every suggested transfer to zero', async () => {
    for (const transfer of await localMoney.transfers('trip-tokyo'))
      await localMoney.settle('trip-tokyo', transfer);
    expect(await localMoney.transfers('trip-tokyo')).toEqual([]);
    expect((await localMoney.balances('trip-tokyo')).every((item) => item.balance === 0)).toBe(true);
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
