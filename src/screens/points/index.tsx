import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useBadges, useLeaderboard } from '@/features/gamification';
import { useCanEdit, usePlaces, useTrip } from '@/features/planning';
import { useCelebrate } from '@/screens/badges/use-celebrate';
import { Button, Card, Doka, EmptyState, Screen, Skeleton, Text, space } from '@/ui';

import { BadgeStrip } from './badge-strip';
import { Leaderboard } from './leaderboard';
import { Timeline } from './timeline';

export function Points({ tripId }: { tripId: string }) {
  const board = useLeaderboard(tripId);
  const badges = useBadges();
  const places = usePlaces();
  const trip = useTrip(tripId);
  const canEdit = useCanEdit(tripId);
  useCelebrate();

  if (board.isError) {
    return (
      <EmptyState title="Couldn’t load points" message="Check your connection and try again." pose="oops">
        <Button title="Try again" variant="secondary" onPress={board.refetch} />
      </EmptyState>
    );
  }
  if (board.isLoading || !places.data || !trip.data) {
    return (
      <Screen>
        <Skeleton height={140} />
        <Skeleton height={200} />
      </Screen>
    );
  }

  const me = board.standings.find((row) => row.userId === board.userId);
  const isActive = trip.data.status === 'active';
  const checkIn = () => router.push({ pathname: '/trip/[tripId]/check-in', params: { tripId } });
  const summary = () => router.push({ pathname: '/trip/[tripId]/summary', params: { tripId } });
  const placeById = new Map(places.data.map((place) => [place.id, place]));

  return (
    <Screen>
      <Card>
        <View style={styles.hero}>
          <View style={styles.grow}>
            <Text variant="caption" tone="muted">
              Your points on this trip
            </Text>
            <Text variant="display" style={styles.number}>
              {me?.points ?? 0} pts
            </Text>
            <Text variant="callout" tone="muted">
              {me ? `#${me.rank} of ${board.standings.length}` : 'Not ranked'} · {board.mine.length}{' '}
              {board.mine.length === 1 ? 'check-in' : 'check-ins'}
            </Text>
          </View>
          <Doka pose={me?.rank === 1 && me.points > 0 ? 'cheer' : 'run'} size={96} />
        </View>
        <View style={styles.actions}>
          {isActive && canEdit ? <Button title="Check in" style={styles.grow} onPress={checkIn} /> : null}
          <Button title="Summary" variant="secondary" style={styles.grow} onPress={summary} />
        </View>
      </Card>
      {board.standings.length > 1 ? <Leaderboard standings={board.standings} userId={board.userId} /> : null}
      <BadgeStrip badges={(badges.data ?? []).filter((badge) => badge.tripId === tripId)} />
      {board.mine.length > 0 ? (
        <Timeline checkIns={board.mine} places={placeById} />
      ) : (
        <EmptyState
          title="No check-ins yet"
          message={
            isActive
              ? 'Check in at places on your plan to earn points.'
              : 'Points arrive once the trip starts.'
          }
          pose="explore"
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  number: {
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
});
