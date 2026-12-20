import { AppError } from '@/lib/app-error';
import { db } from '@/lib/local-db';
import { drain, outbox } from '@/lib/outbox';

import type { ExpenseInput } from '../domain/types';
import { apiMoney, moneyCommands } from './api-money-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

jest.mock('@/lib/api/upload', () => ({ formWith: async (field: string, uri: string) => ({ field, uri }) }));

const tripId = 'trip-money';

const base = `/api/v1/trips/${tripId}`;

const row = { id: 'b1', tripId, category: 'food' as const, limit: 20000, extra: 0 };

const input = (title: string): ExpenseInput => ({
  title,
  category: 'food',
  amount: 1000,
  currency: 'USD',
  paidBy: 'me',
  spentAt: '2027-01-10T19:30:00',
  split: { method: 'equal', memberIds: ['me', 'mate'] },
});

const calls = (method: string) =>
  mockRequest.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === method).map(([path]) => path);

describe('apiMoney', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    outbox.setState({ commands: [] });
    db.setState((state) => ({
      trips: {
        ...state.trips,
        [tripId]: {
          id: tripId,
          name: 'Kampot',
          destination: 'Kampot',
          startDate: '2027-01-10',
          endDate: '2027-01-12',
          currency: 'USD',
          status: 'planning',
          inviteCode: 'ABCDEFGHJK',
          createdBy: 'me',
        },
      },
      members: {
        ...state.members,
        me: { id: 'me', tripId, role: 'owner' },
        mate: { id: 'mate', tripId, role: 'editor' },
      },
      expenses: Object.fromEntries(
        Object.entries(state.expenses).filter(([, item]) => item.tripId !== tripId),
      ),
    }));
  });

  it('saves 3 expenses offline, keeps them through retries, and sends each once when back online', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    for (const title of ['Coffee', 'Tuk-tuk', 'Crab']) await apiMoney.saveExpense(tripId, input(title));
    await drain(moneyCommands);
    expect(await apiMoney.expenses(tripId)).toHaveLength(3);
    expect(outbox.getState().commands).toHaveLength(3);
    mockRequest.mockReset();
    mockRequest.mockResolvedValue({});
    await drain(moneyCommands, () => Date.now() + 60_000);
    await drain(moneyCommands, () => Date.now() + 60_000);
    const sent = calls('PUT');
    expect(sent).toHaveLength(3);
    expect(new Set(sent).size).toBe(3);
    expect(outbox.getState().commands).toEqual([]);
    const [, init] = mockRequest.mock.calls[0]!;
    expect(JSON.parse(init.body)).toMatchObject({
      title: 'Coffee',
      baseAmount: 1000,
      spentAt: '2027-01-10T19:30:00',
      shares: [
        { memberId: 'mate', amount: 500 },
        { memberId: 'me', amount: 500 },
      ],
    });
  });

  it('shows the server’s expenses but keeps local changes that are still waiting', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    const mine = await apiMoney.saveExpense(tripId, input('Mine, not sent yet'));
    await drain(moneyCommands);
    const remote = {
      id: 'remote-1',
      tripId,
      title: 'Hotel',
      category: 'stay',
      amount: 4000,
      currency: 'USD',
      rate: 1,
      baseAmount: 4000,
      paidBy: 'mate',
      spentAt: '2027-01-10T14:00:00',
      splitMethod: 'equal',
      updatedAt: '2027-01-10T14:01:00.000Z',
      shares: [{ id: 's1', expenseId: 'remote-1', memberId: 'mate', amount: 4000 }],
    };
    mockRequest.mockImplementation(async (path: string) => (path.endsWith('/expenses') ? [remote] : []));
    const titles = (await apiMoney.expenses(tripId)).map((item) => item.title).sort();
    expect(titles).toEqual(['Hotel', 'Mine, not sent yet']);
    expect((await apiMoney.shares(tripId)).map((item) => item.expenseId).sort()).toEqual(
      [mine.id, mine.id, 'remote-1'].sort(),
    );
  });

  it('hides a deleted expense even before the delete reaches the server', async () => {
    mockRequest.mockResolvedValue({});
    const expense = await apiMoney.saveExpense(tripId, input('Wrong'));
    await drain(moneyCommands);
    mockRequest.mockReset();
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    await apiMoney.removeExpense(expense.id);
    mockRequest.mockImplementation(async (path: string, init?: RequestInit) => {
      if (init?.method) throw new AppError('network', 'offline');
      return path.endsWith('/expenses') ? [{ ...expense, shares: [] }] : [];
    });
    expect(await apiMoney.expenses(tripId)).toEqual([]);
    expect(outbox.getState().commands.map((item) => item.type)).toEqual(['expense.delete']);
  });

  it('queues a payment and sends it with its own id', async () => {
    mockRequest.mockResolvedValue({});
    const settlement = await apiMoney.settle(tripId, { from: 'mate', to: 'me', amount: 500 });
    await drain(moneyCommands);
    expect(mockRequest).toHaveBeenCalledWith(`${base}/settlements/${settlement.id}`, {
      method: 'PUT',
      body: JSON.stringify({ from: 'mate', to: 'me', amount: 500, settledAt: settlement.settledAt }),
    });
  });

  it('reads the trip budget from the server and keeps a local copy', async () => {
    mockRequest.mockResolvedValue([row]);
    await expect(apiMoney.budgets(tripId)).resolves.toEqual([row]);
    expect(mockRequest).toHaveBeenCalledWith(`${base}/budget`);
    expect(db.getState().budgets.b1).toEqual(row);
  });

  it('saves the whole budget in one request and updates the local total', async () => {
    mockRequest.mockResolvedValue([row]);
    const budget = { total: 50000, rows: [{ category: 'food' as const, limit: 20000, extra: 0 }] };
    await apiMoney.saveBudget(tripId, budget);
    expect(mockRequest).toHaveBeenCalledWith(`${base}/budget`, {
      method: 'PUT',
      body: JSON.stringify(budget),
    });
    expect(db.getState().trips[tripId]?.budget).toBe(50000);
  });
});

describe('apiMoney rates', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    outbox.setState({ commands: [] });
  });

  it('converts with the live rate and keeps that rate when the expense is edited later', async () => {
    mockRequest.mockResolvedValue({ rate: 1.1, asOf: '2026-12-20T00:00:00.000Z' });
    const euros = { ...input('Museum'), currency: 'EUR' };
    const expense = await apiMoney.saveExpense(tripId, euros);
    expect(expense).toMatchObject({ rate: 1.1, baseAmount: 1100 });
    mockRequest.mockResolvedValue({ rate: 2, asOf: '2026-12-21T00:00:00.000Z' });
    const edited = await apiMoney.saveExpense(tripId, { ...euros, title: 'Museum + guide' }, expense.id);
    expect(edited).toMatchObject({ rate: 1.1, baseAmount: 1100 });
  });
});

describe('apiMoney receipts', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    outbox.setState({ commands: [] });
  });

  it('uploads a new receipt photo after its expense, and keeps the photo on this phone', async () => {
    mockRequest.mockResolvedValue({});
    const expense = await apiMoney.saveExpense(tripId, {
      ...input('Dinner'),
      receipt: 'file:///receipt.jpg',
    });
    await drain(moneyCommands);
    expect(mockRequest.mock.calls.map(([path, init]) => `${init?.method} ${path}`)).toEqual([
      `PUT ${base}/expenses/${expense.id}`,
      `POST ${base}/expenses/${expense.id}/receipt`,
    ]);
    expect(mockRequest.mock.calls[1]?.[1].body).toEqual({ field: 'receipt', uri: 'file:///receipt.jpg' });
    mockRequest.mockImplementation(async (path: string) =>
      path.endsWith('/expenses') ? [{ ...expense, receipt: 'https://files/r.webp', shares: [] }] : [],
    );
    expect((await apiMoney.expenses(tripId)).find((item) => item.id === expense.id)?.receipt).toBe(
      'file:///receipt.jpg',
    );
  });

  it('removes the photo on the server when it is taken off, and forgets a waiting upload when deleted', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    const expense = await apiMoney.saveExpense(tripId, {
      ...input('Dinner'),
      receipt: 'https://files/r.webp',
    });
    outbox.setState({ commands: [] });
    await apiMoney.saveExpense(tripId, { ...input('Dinner') }, expense.id);
    expect(outbox.getState().commands.map((item) => item.type)).toEqual(['expense.upsert', 'receipt.delete']);
    outbox.setState({ commands: [] });
    await apiMoney.saveExpense(tripId, { ...input('Dinner'), receipt: 'file:///new.jpg' }, expense.id);
    await apiMoney.removeExpense(expense.id);
    expect(outbox.getState().commands.map((item) => item.type)).toEqual(['expense.delete']);
  });
});
