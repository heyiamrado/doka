import { Stack } from 'expo-router';

import { useExpense, useShares } from '@/features/money';
import { useCanEdit, useMembers, useMyMember, useTrip } from '@/features/planning';
import { EmptyState, Screen, Skeleton } from '@/ui';

import { ExpenseForm } from './form';

export function ExpenseSheet({ tripId, expenseId }: { tripId: string; expenseId?: string }) {
  const trip = useTrip(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const expense = useExpense(tripId, expenseId ?? '');
  const shares = useShares(tripId);
  const canEdit = useCanEdit(tripId);
  const title = expenseId ? 'Edit expense' : 'Add expense';

  if (!trip.data || !members.data || !shares.data || (expenseId && !expense.data)) {
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
        <Skeleton height={110} />
        <Skeleton height={56} />
        <Skeleton height={200} />
      </Screen>
    );
  }

  if (!canEdit) {
    return (
      <EmptyState title="View only" message="Viewers can see the money but can't log expenses." pose="shy" />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title }} />
      <ExpenseForm
        trip={trip.data}
        members={members.data}
        meId={me?.id}
        expense={expense.data}
        shares={expenseId ? shares.data.filter((share) => share.expenseId === expenseId) : undefined}
      />
    </>
  );
}
