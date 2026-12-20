import type { Command } from '@/lib/outbox';

import { titleOf } from './use-sync-issues';

const command = (type: string, body: unknown): Command => ({
  id: 'c1',
  tripId: 'trip-x',
  type,
  key: 'k1',
  body,
  createdAt: 0,
  attempts: 0,
  nextAt: 0,
  status: 'failed',
});

describe('sync issue titles', () => {
  it('names the change so the traveler knows what didn’t sync', () => {
    expect(titleOf(command('expense.upsert', { title: 'Crab dinner' }))).toBe('Expense · Crab dinner');
    expect(titleOf(command('expense.delete', null))).toBe('Deleted expense');
    expect(titleOf(command('settlement.upsert', { amount: 500 }))).toBe('Payment');
  });
});
