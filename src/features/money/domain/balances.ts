import type { Expense, Settlement, Share } from './types';

export type Balance = { memberId: string; paid: number; owed: number; balance: number };

export type Transfer = { from: string; to: string; amount: number };

export function balances(
  memberIds: string[],
  expenses: Expense[],
  shares: Share[],
  settlements: Settlement[],
): Balance[] {
  const paid = new Map<string, number>();
  const owed = new Map<string, number>();
  const sent = new Map<string, number>();
  const add = (map: Map<string, number>, id: string, value: number) =>
    map.set(id, (map.get(id) ?? 0) + value);
  for (const expense of expenses) add(paid, expense.paidBy, expense.baseAmount);
  for (const share of shares) add(owed, share.memberId, share.amount);
  for (const settlement of settlements) {
    add(sent, settlement.from, settlement.amount);
    add(sent, settlement.to, -settlement.amount);
  }
  return memberIds.map((memberId) => {
    const memberPaid = paid.get(memberId) ?? 0;
    const memberOwed = owed.get(memberId) ?? 0;
    return {
      memberId,
      paid: memberPaid,
      owed: memberOwed,
      balance: memberPaid - memberOwed + (sent.get(memberId) ?? 0),
    };
  });
}

export function transfers(list: Balance[]): Transfer[] {
  const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : 1);
  const creditors = list
    .filter((item) => item.balance > 0)
    .map((item) => ({ id: item.memberId, left: item.balance }))
    .sort((a, b) => b.left - a.left || byId(a, b));
  const debtors = list
    .filter((item) => item.balance < 0)
    .map((item) => ({ id: item.memberId, left: -item.balance }))
    .sort((a, b) => b.left - a.left || byId(a, b));
  const result: Transfer[] = [];
  while (creditors[0] && debtors[0]) {
    const creditor = creditors[0];
    const debtor = debtors[0];
    const amount = Math.min(creditor.left, debtor.left);
    result.push({ from: debtor.id, to: creditor.id, amount });
    creditor.left -= amount;
    debtor.left -= amount;
    if (creditor.left === 0) creditors.shift();
    if (debtor.left === 0) debtors.shift();
  }
  return result;
}
