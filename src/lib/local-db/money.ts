import { convert, demoRate } from './rates';

import type {
  BudgetCategory,
  Expense,
  ExpenseCategory,
  Settlement,
  Share,
} from '@/features/money/domain/types';

const jane = 'member-kampot-jane';
const dara = 'member-kampot-dara';
const mina = 'member-kampot-mina';
const everyone = [jane, dara, mina];

type Row = [
  id: string,
  title: string,
  category: ExpenseCategory,
  amount: number,
  paidBy: string,
  day: number,
  time: string,
  stopId?: string,
  currency?: string,
  shares?: [member: string, amount: number][],
];

const rows: Row[] = [
  ['hotel', 'Riverside bungalow, 4 nights', 'stay', 18000, jane, 1, '08:00'],
  ['bus', 'Bus from Phnom Penh', 'transport', 3300, dara, 1, '07:10'],
  ['pepper', 'Kampot pepper gift bags', 'shopping', 123000, mina, 1, '11:40', 'stop-kampot-2', 'KHR'],
  ['amok', 'Fish amok lunch', 'food', 61500, jane, 1, '13:00', undefined, 'KHR'],
  ['coffee', 'Iced coffee by the bridge', 'food', 24600, dara, 2, '08:45', undefined, 'KHR'],
  ['epicarts', 'Lunch at Epic Arts Café', 'food', 1500, jane, 2, '11:05', 'stop-kampot-5'],
  [
    'gifts',
    'Krama scarves',
    'shopping',
    1200,
    mina,
    2,
    '16:20',
    undefined,
    'USD',
    [
      [mina, 800],
      [jane, 400],
    ],
  ],
  ['tuktuk', 'Tuk-tuk to the river', 'transport', 20500, jane, 2, '18:30', undefined, 'KHR'],
];

const equal = (amount: number, members: string[]) => {
  const base = Math.floor(amount / members.length);
  const left = amount - base * members.length;
  return members.map((member, index): [string, number] => [member, base + (index < left ? 1 : 0)]);
};

export function createMoney(dayDate: (day: number) => string) {
  const expenses: Expense[] = rows.map(
    ([id, title, category, amount, paidBy, day, time, stopId, currency = 'USD', shares]) => {
      const rate = demoRate(currency, 'USD') ?? 1;
      return {
        id: `expense-kampot-${id}`,
        tripId: 'trip-kampot',
        title,
        category,
        amount,
        currency,
        rate,
        baseAmount: convert(amount, currency, 'USD', rate),
        paidBy,
        stopId,
        spentAt: `${dayDate(day)}T${time}:00`,
        splitMethod: shares ? 'exact' : 'equal',
      };
    },
  );

  const shares: Share[] = rows.flatMap(([id, , , , , , , , , exact], index) =>
    (exact ?? equal(expenses[index]?.baseAmount ?? 0, everyone)).map(([memberId, part]) => ({
      id: `share-kampot-${id}-${memberId}`,
      expenseId: `expense-kampot-${id}`,
      memberId,
      amount: part,
      raw: exact ? part : undefined,
    })),
  );

  const settlements: Settlement[] = [
    {
      id: 'settlement-kampot-1',
      tripId: 'trip-kampot',
      from: mina,
      to: jane,
      amount: 1000,
      settledAt: `${dayDate(2)}T21:00:00`,
    },
  ];

  const limits: [ExpenseCategory, number, number][] = [
    ['stay', 40000, 18000],
    ['food', 35000, 10000],
    ['transport', 20000, 5000],
    ['tickets', 15000, 0],
    ['shopping', 25000, 0],
    ['other', 15000, 2000],
  ];
  const budgets: BudgetCategory[] = limits.map(([category, limit, extra]) => ({
    id: `budget-kampot-${category}`,
    tripId: 'trip-kampot',
    category,
    limit,
    extra,
  }));

  return { expenses, shares, settlements, budgets };
}
