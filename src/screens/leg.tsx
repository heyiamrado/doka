import { format } from 'date-fns';
import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { activeSeconds, useLeg } from '@/features/journey';
import { useExpenses, useShares } from '@/features/money';
import {
  useCanEdit,
  useDays,
  useMembers,
  useMyMember,
  usePlaces,
  useStops,
  useTrip,
} from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { dayLabel } from '@/lib/dates';
import { formatDistance, formatDuration } from '@/lib/units';
import { ExpenseRow } from '@/screens/split/expense-row';
import { Button, Card, EmptyState, Screen, Skeleton, Text, legColors, radius, space } from '@/ui';

import { PhotoGrid } from './journey/photo-grid';

export function LegDetail({ tripId, legId }: { tripId: string; legId: string }) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const places = usePlaces();
  const stops = useStops(tripId);
  const expenses = useExpenses(tripId);
  const shares = useShares(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const canEdit = useCanEdit(tripId);
  const { isLoading, session, leg, photos } = useLeg(tripId, legId);

  if (!isLoading && !leg) {
    return (
      <EmptyState title="This leg is gone" message="The route may have changed." pose="oops">
        <Button title="Close" onPress={() => router.back()} />
      </EmptyState>
    );
  }
  if (!trip.data || !days.data || !places.data || !stops.data || !expenses.data || !members.data || !leg) {
    return (
      <Screen>
        <Skeleton height={120} />
        <Skeleton height={200} />
      </Screen>
    );
  }

  const currency = trip.data.currency;
  const name = (placeId: string | undefined, fallback: string) =>
    (placeId && places.data.find((place) => place.id === placeId)?.name) ?? fallback;
  const from = name(leg.from, 'Start');
  const to = name(leg.to, session?.status === 'ended' ? 'End' : 'Now');
  const day = days.data.find((item) => item.id === session?.dayId);
  const seconds = activeSeconds(leg.segments.flat());
  const speed = seconds > 0 ? (leg.distance / seconds) * 3.6 : 0;
  const stopIds = new Set(stops.data.filter((stop) => stop.placeId === leg.to).map((stop) => stop.id));
  const spent = expenses.data.filter(
    (expense) =>
      (expense.stopId && stopIds.has(expense.stopId)) ||
      (!expense.stopId &&
        expense.category !== 'stay' &&
        Date.parse(expense.spentAt) >= Date.parse(leg.startedAt) &&
        Date.parse(expense.spentAt) <= Date.parse(leg.endedAt)),
  );
  const total = spent.reduce((sum, expense) => sum + expense.baseAmount, 0);
  const names = new Map(members.data.map((member) => [member.id, member.name]));
  const facts = [
    { label: 'Distance', value: formatDistance(leg.distance) },
    { label: 'Moving', value: formatDuration(seconds) },
    { label: 'Avg speed', value: `${speed.toFixed(1)} km/h` },
  ];

  return (
    <Screen>
      <Stack.Screen options={{ title: `Leg ${leg.index + 1}${day ? ` · ${dayLabel(day.date)}` : ''}` }} />
      <Card>
        <View style={styles.title}>
          <View style={[styles.swatch, { backgroundColor: legColors[leg.index % legColors.length] }]} />
          <View style={styles.grow}>
            <Text variant="title">
              {from} → {to}
            </Text>
            <Text variant="callout" tone="muted">
              {format(leg.startedAt, 'HH:mm')}–{format(leg.endedAt, 'HH:mm')}
            </Text>
          </View>
        </View>
        <View style={styles.facts}>
          {facts.map((fact) => (
            <View
              key={fact.label}
              style={styles.grow}
              accessible
              accessibilityLabel={`${fact.label} ${fact.value}`}
            >
              <Text variant="headline">{fact.value}</Text>
              <Text variant="caption" tone="muted">
                {fact.label}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text variant="headline">Photos</Text>
        {photos.length > 0 ? (
          <PhotoGrid
            photos={photos}
            inset={space.lg * 4}
            onOpen={(id) =>
              router.push({ pathname: '/trip/[tripId]/photo/[photoId]', params: { tripId, photoId: id } })
            }
          />
        ) : (
          <Text variant="callout" tone="muted">
            No photos on this leg.
          </Text>
        )}
      </Card>

      <Card style={styles.spend}>
        <View style={styles.header}>
          <Text variant="headline" style={styles.grow}>
            Spent on this leg
          </Text>
          <Text variant="headline">{formatMoney(total, currency)}</Text>
        </View>
        {spent.map((expense) => (
          <ExpenseRow
            key={expense.id}
            expense={expense}
            tripCurrency={currency}
            payer={expense.paidBy === me?.id ? 'You' : (names.get(expense.paidBy) ?? 'Someone')}
            people={(shares.data ?? []).filter((share) => share.expenseId === expense.id).length}
            onPress={() =>
              router.push({
                pathname: '/trip/[tripId]/expense/[expenseId]',
                params: { tripId, expenseId: expense.id },
              })
            }
          />
        ))}
        {spent.length === 0 ? (
          <Text variant="callout" tone="muted">
            Nothing spent on this leg.
          </Text>
        ) : null}
        {canEdit ? (
          <Button
            title="Add expense"
            variant="secondary"
            size="sm"
            onPress={() => router.push({ pathname: '/trip/[tripId]/expense/new', params: { tripId } })}
          />
        ) : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    flexDirection: 'row',
    gap: space.md,
  },
  swatch: {
    width: 6,
    borderRadius: radius.pill,
  },
  grow: {
    flex: 1,
  },
  facts: {
    flexDirection: 'row',
    gap: space.md,
  },
  spend: {
    gap: space.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
