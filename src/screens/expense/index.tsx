import { Stack } from 'expo-router';

import { useExpense, useShares } from '@/features/money';
import {
  useCanEdit,
  useDays,
  useMembers,
  useMyMember,
  usePlaces,
  useStops,
  useTrip,
} from '@/features/planning';
import { EmptyState, Screen, Skeleton } from '@/ui';

import { ExpenseForm, type Draft } from './form';

type Props = {
  tripId: string;
  expenseId?: string;
  draft?: Draft;
};

export function ExpenseSheet({ tripId, expenseId, draft }: Props) {
  const trip = useTrip(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const expense = useExpense(tripId, expenseId ?? '');
  const shares = useShares(tripId);
  const canEdit = useCanEdit(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const title = expenseId ? 'Edit expense' : 'Add expense';

  if (
    !trip.data ||
    !members.data ||
    !shares.data ||
    !days.data ||
    !stops.data ||
    !places.data ||
    (expenseId && !expense.data)
  ) {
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

  const dates = new Map(days.data.map((day) => [day.id, day.date]));
  const names = new Map(places.data.map((place) => [place.id, place.name]));
  const options = stops.data.map((stop) => ({
    id: stop.id,
    name: names.get(stop.placeId) ?? 'Stop',
    date: dates.get(stop.dayId) ?? '',
  }));

  return (
    <>
      <Stack.Screen options={{ title }} />
      <ExpenseForm
        trip={trip.data}
        stops={options}
        members={members.data}
        meId={me?.id}
        expense={expense.data}
        shares={expenseId ? shares.data.filter((share) => share.expenseId === expenseId) : undefined}
        draft={draft}
      />
    </>
  );
}
