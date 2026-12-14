import type {
  BudgetCategory,
  Expense,
  ExpenseCategory,
  Settlement,
  Share,
} from '@/features/money/domain/types';

const jane = 'member-tokyo-jane';
const dara = 'member-tokyo-dara';
const mina = 'member-tokyo-mina';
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
  shares?: [member: string, amount: number][],
];

const rows: Row[] = [
  ['hotel', 'Hotel Gracery, 4 nights', 'stay', 96000, jane, 1, '08:00'],
  ['narex', 'Narita Express', 'transport', 9840, dara, 1, '07:10'],
  ['skytree', 'Skytree tickets', 'tickets', 9300, mina, 1, '11:40', 'stop-tokyo-2'],
  ['ramen', 'Ramen at Rokurinsha', 'food', 4200, jane, 1, '13:00'],
  ['sushi', 'Tsukiji sushi breakfast', 'food', 12600, dara, 2, '08:45', 'stop-tokyo-4'],
  ['teamlab', 'teamLab Planets', 'tickets', 11400, jane, 2, '11:05', 'stop-tokyo-5'],
  [
    'gifts',
    'Souvenirs',
    'shopping',
    6500,
    mina,
    2,
    '16:20',
    undefined,
    [
      [mina, 4500],
      [jane, 2000],
    ],
  ],
  ['suica', 'Suica top-up', 'transport', 3000, jane, 2, '18:30'],
];

const equal = (amount: number, members: string[]) => {
  const base = Math.floor(amount / members.length);
  const left = amount - base * members.length;
  return members.map((member, index): [string, number] => [member, base + (index < left ? 1 : 0)]);
};

export function createMoney(dayDate: (day: number) => string) {
  const expenses: Expense[] = rows.map(
    ([id, title, category, amount, paidBy, day, time, stopId, shares]) => ({
      id: `expense-tokyo-${id}`,
      tripId: 'trip-tokyo',
      title,
      category,
      amount,
      currency: 'JPY',
      rate: 1,
      baseAmount: amount,
      paidBy,
      stopId,
      spentAt: `${dayDate(day)}T${time}:00`,
      splitMethod: shares ? 'exact' : 'equal',
    }),
  );

  const shares: Share[] = rows.flatMap(([id, , , amount, , , , , exact]) =>
    (exact ?? equal(amount, everyone)).map(([memberId, part]) => ({
      id: `share-tokyo-${id}-${memberId}`,
      expenseId: `expense-tokyo-${id}`,
      memberId,
      amount: part,
      raw: exact ? part : undefined,
    })),
  );

  const settlements: Settlement[] = [
    {
      id: 'settlement-tokyo-1',
      tripId: 'trip-tokyo',
      from: mina,
      to: jane,
      amount: 10000,
      settledAt: `${dayDate(2)}T21:00:00`,
    },
  ];

  const limits: [ExpenseCategory, number, number][] = [
    ['stay', 100000, 96000],
    ['food', 60000, 30000],
    ['transport', 25000, 18000],
    ['tickets', 35000, 0],
    ['shopping', 50000, 0],
    ['other', 30000, 5000],
  ];
  const budgets: BudgetCategory[] = limits.map(([category, limit, extra]) => ({
    id: `budget-tokyo-${category}`,
    tripId: 'trip-tokyo',
    category,
    limit,
    extra,
  }));

  return { expenses, shares, settlements, budgets };
}
