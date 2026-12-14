import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { tripGroup, useTrips, type TripGroup } from '@/features/planning';
import {
  Button,
  EmptyState,
  Icon,
  IconButton,
  Screen,
  SegmentedControl,
  Skeleton,
  Text,
  radius,
  shadow,
  space,
  useTheme,
} from '@/ui';

import { ActiveCard } from './active-card';
import { TripCard } from './trip-card';

const segments: { value: TripGroup; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'active', label: 'Active' },
  { value: 'past', label: 'Past' },
];

const empty = {
  upcoming: {
    title: 'No trips planned yet',
    message: 'Where to next? Doka is ready to pack.',
    pose: 'explore',
  },
  active: {
    title: 'Not travelling right now',
    message: 'Start planning and Doka will count the days.',
    pose: 'hello',
  },
  past: {
    title: 'No past trips yet',
    message: 'Finished trips and their memories will live here.',
    pose: 'mark',
  },
} as const;

function Loading() {
  return (
    <View style={styles.list}>
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} height={96} />
      ))}
    </View>
  );
}

function NewTripButton() {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="New trip"
      onPress={() => router.push('/trip/new')}
      style={({ pressed }) => [
        styles.fab,
        { backgroundColor: colors.primary, boxShadow: shadow.raised, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Icon name={{ ios: 'plus', android: 'add' }} size={20} color={colors.onPrimary} />
      <Text variant="headline" tone="onPrimary">
        New trip
      </Text>
    </Pressable>
  );
}

export function Trips() {
  const trips = useTrips();
  const all = trips.data ?? [];
  const hasActive = all.some((trip) => tripGroup(trip) === 'active');
  const [picked, setPicked] = useState<TripGroup | null>(null);
  const group = picked ?? (hasActive ? 'active' : 'upcoming');
  const shown = all.filter((trip) => tripGroup(trip) === group);
  const ordered = group === 'past' ? [...shown].reverse() : shown;

  return (
    <View style={styles.screen}>
      <Screen
        title="Trips"
        action={
          <IconButton
            icon={{ ios: 'ticket', android: 'confirmation_number' }}
            label="Join a trip with a code"
            onPress={() => router.push('/join')}
          />
        }
      >
        <SegmentedControl options={segments} value={group} onChange={setPicked} />
        {trips.isPending ? <Loading /> : null}
        {trips.isError ? (
          <EmptyState
            title="Couldn’t load your trips"
            message="Check your connection and try again."
            pose="oops"
          >
            <Button title="Try again" variant="secondary" onPress={() => trips.refetch()} />
          </EmptyState>
        ) : null}
        {trips.isSuccess && ordered.length === 0 ? (
          <EmptyState title={empty[group].title} message={empty[group].message} pose={empty[group].pose}>
            <Button title="Plan a trip" onPress={() => router.push('/trip/new')} />
          </EmptyState>
        ) : null}
        {trips.isSuccess && ordered.length > 0 ? (
          <Animated.View key={group} entering={FadeIn.duration(200)} style={styles.list}>
            {ordered.map((trip) =>
              group === 'active' ? (
                <ActiveCard key={trip.id} trip={trip} />
              ) : (
                <TripCard key={trip.id} trip={trip} />
              ),
            )}
          </Animated.View>
        ) : null}
      </Screen>
      <NewTripButton />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  list: {
    gap: space.md,
  },
  fab: {
    position: 'absolute',
    right: space.xl,
    bottom: space.lg,
    minHeight: 52,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
});
