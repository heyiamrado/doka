import { useQueryClient } from '@tanstack/react-query';

import { db } from '@/lib/local-db';
import { remove, retry, useCommands, useIsOffline, type Command } from '@/lib/outbox';
import { tripKeys } from '@/lib/query/keys';

export const titleOf = ({ type, body }: Command) => {
  if (type === 'settlement.upsert') return 'Payment';
  if (type.startsWith('receipt.')) return 'Receipt photo';
  if (type === 'checkin.create') return 'Check-in';
  if (type === 'session.save') return 'Day recording';
  if (type === 'track.append') return 'Route points';
  if (type.startsWith('photo.')) return 'Journey photo';
  if (type === 'expense.delete') return 'Deleted expense';
  const title = (body as { title?: string } | null)?.title;
  return title ? `Expense · ${title}` : 'Expense';
};

export function useSyncStatus(tripId: string) {
  const commands = useCommands(tripId);
  const failed = commands.filter((item) => item.status === 'failed').length;
  return { isOffline: useIsOffline(), failed, waiting: commands.length - failed };
}

export function useSyncIssues() {
  const client = useQueryClient();
  const issues = useCommands()
    .filter((item) => item.status === 'failed')
    .map((item) => ({
      id: item.id,
      title: titleOf(item),
      trip: db.getState().trips[item.tripId]?.name ?? 'Trip',
      error: item.error ?? 'The server refused this change.',
      tripId: item.tripId,
    }));
  const discard = (id: string, tripId: string) => {
    remove(id);
    client.invalidateQueries({ queryKey: tripKeys.money(tripId) });
  };
  return { issues, retry, discard };
}
