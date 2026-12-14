import { format } from 'date-fns';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useBadges, useLeaderboard } from '@/features/gamification';
import { usePhotos, useTripWalks } from '@/features/journey';
import { useBudget, useTransfers } from '@/features/money';
import { useDays, useTrip } from '@/features/planning';
import { dayCount, formatRange } from '@/lib/dates';
import { formatDistance } from '@/lib/units';
import { StateBadge, useStateColor } from '@/screens/budget/state';
import { categoryLabels } from '@/screens/money/category-chips';
import { CategoryTile } from '@/screens/money/category-tile';
import { BadgeStrip } from '@/screens/points/badge-strip';
import {
  BudgetRing,
  Button,
  Card,
  Doka,
  EmptyState,
  ListRow,
  MoneyText,
  Screen,
  Skeleton,
  StatRow,
  Text,
  radius,
  space,
} from '@/ui';

export function Summary({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const budget = useBudget(tripId);
  const board = useLeaderboard(tripId);
  const walks = useTripWalks(tripId);
  const photos = usePhotos(tripId);
  const transfers = useTransfers(tripId);
  const badges = useBadges();
  const total = budget.data?.total;
  const ringColor = useStateColor(total?.state ?? 'none');

  if (trip.isError || budget.isError) {
    return (
      <EmptyState
        title="Couldn’t load the summary"
        message="Check your connection and try again."
        pose="oops"
      >
        <Button title="Try again" variant="secondary" onPress={() => (trip.refetch(), budget.refetch())} />
      </EmptyState>
    );
  }
  if (!trip.data || !days.data || !budget.data || !total || board.isLoading || walks.isLoading) {
    return (
      <Screen>
        <Skeleton height={160} />
        <Skeleton height={220} />
      </Screen>
    );
  }

  const { currency, status } = trip.data;
  const me = board.standings.find((row) => row.userId === board.userId);
  const top = [...budget.data.categories]
    .filter((line) => line.actual > 0)
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 3);
  const highlights = (photos.data ?? []).slice(0, 6);
  const dayOf = new Map(days.data.map((day) => [day.id, day.date]));
  const isDone = status === 'completed' || status === 'archived';

  return (
    <Screen>
      <Card>
        <View style={styles.hero}>
          <View style={styles.grow}>
            <Text variant="caption" tone="primary" style={styles.kicker}>
              {isDone ? 'TRIP COMPLETE' : 'SO FAR'}
            </Text>
            <Text variant="title">{trip.data.name}</Text>
            <Text variant="callout" tone="muted">
              {trip.data.destination} · {formatRange(trip.data.startDate, trip.data.endDate)}
            </Text>
          </View>
          <Doka pose="cheer" size={96} />
        </View>
        <StatRow
          items={[
            { label: 'Days', value: String(dayCount(trip.data.startDate, trip.data.endDate)) },
            { label: 'Walked', value: formatDistance(walks.distance) },
            { label: 'Check-ins', value: String(board.mine.length) },
            { label: 'Points', value: String(me?.points ?? 0) },
          ]}
        />
      </Card>

      <Card>
        <Text variant="headline">Spend</Text>
        <View style={styles.spend}>
          <BudgetRing ratio={total.ratio} color={ringColor} size={120}>
            <MoneyText
              amount={total.actual}
              currency={currency}
              variant="headline"
              compact
              numberOfLines={1}
            />
          </BudgetRing>
          <View style={styles.grow}>
            <StateBadge state={total.state} />
            <Text variant="callout" tone="muted">
              {total.limit !== undefined ? 'of ' : 'planned '}
              <MoneyText
                amount={total.limit ?? total.expected}
                currency={currency}
                variant="callout"
                tone="muted"
              />
            </Text>
          </View>
        </View>
        {top.map((line) => (
          <View key={line.category} style={styles.row}>
            <CategoryTile category={line.category} size={36} />
            <Text variant="body" style={styles.grow}>
              {categoryLabels[line.category]}
            </Text>
            <MoneyText amount={line.actual} currency={currency} variant="headline" />
          </View>
        ))}
        {transfers.data && transfers.data.length > 0 ? (
          <Button
            title="Settle up"
            onPress={() => router.push({ pathname: '/trip/[tripId]/settle', params: { tripId } })}
          />
        ) : (
          <Text variant="callout" tone="success">
            Everyone is square.
          </Text>
        )}
      </Card>

      <BadgeStrip badges={(badges.data ?? []).filter((badge) => badge.tripId === tripId)} />

      {highlights.length > 0 ? (
        <Card>
          <Text variant="headline">Photo highlights</Text>
          <View style={styles.grid}>
            {highlights.map((photo) => (
              <Pressable
                key={photo.id}
                accessibilityRole="imagebutton"
                accessibilityLabel={photo.caption ?? 'Trip photo'}
                onPress={() =>
                  router.push({
                    pathname: '/trip/[tripId]/photo/[photoId]',
                    params: { tripId, photoId: photo.id },
                  })
                }
                style={styles.cell}
              >
                <Image source={photo.uri} style={styles.photo} contentFit="cover" />
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

      {walks.walks.length > 0 ? (
        <Card>
          <Text variant="headline">Replay a day</Text>
          {walks.walks.map(({ session, distance }) => {
            const date = dayOf.get(session.dayId);
            return (
              <ListRow
                key={session.id}
                title={date ? format(date, 'EEEE, MMM d') : 'A day'}
                subtitle={`${formatDistance(distance)} walked`}
                onPress={() =>
                  router.push({
                    pathname: '/trip/[tripId]/replay',
                    params: { tripId, sessionId: session.id },
                  })
                }
              />
            );
          })}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  kicker: {
    letterSpacing: 1,
  },
  grow: {
    flex: 1,
    gap: space.xs,
  },
  spend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  cell: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  photo: {
    flex: 1,
  },
});
