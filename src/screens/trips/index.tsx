import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { tripGroup, useTrips, type TripGroup } from '@/features/planning';
import {
  Button,
  EmptyState,
  Icon,
  IconButton,
  SegmentedControl,
  Skeleton,
  Text,
  radius,
  shadow,
  space,
  useTheme,
} from '@/ui';

import { ActiveCard } from './active-card';
import { Stories } from './stories';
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

function Page({ group, width }: { group: TripGroup; width: number }) {
  const trips = useTrips();
  const shown = (trips.data ?? []).filter((trip) => tripGroup(trip) === group);
  const ordered = group === 'past' ? [...shown].reverse() : shown;

  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.page} accessibilityLabel={`${group} trips`}>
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
      {ordered.map((trip) =>
        group === 'active' ? (
          <ActiveCard key={trip.id} trip={trip} />
        ) : (
          <TripCard key={trip.id} trip={trip} />
        ),
      )}
    </ScrollView>
  );
}

export function Trips() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const trips = useTrips();
  const live = (trips.data ?? []).find((trip) => tripGroup(trip) === 'active');
  const hasActive = !!live;
  const [picked, setPicked] = useState<TripGroup | null>(null);
  const group = picked ?? (hasActive ? 'active' : 'upcoming');
  const index = segments.findIndex((segment) => segment.value === group);
  const isEmpty = trips.isSuccess && !trips.data.some((trip) => tripGroup(trip) === group);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const target = useRef<number | null>(null);

  const pick = (value: TripGroup) => {
    const next = segments.findIndex((segment) => segment.value === value);
    target.current = next;
    setPicked(value);
    pager.current?.scrollTo({ x: next * width, animated: true });
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    if (target.current !== null) {
      if (page === target.current) target.current = null;
      return;
    }
    const value = segments[page]?.value;
    if (value && value !== group) setPicked(value);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.titleRow}>
          <Text variant="display" accessibilityRole="header" style={styles.title}>
            Trips
          </Text>
          <IconButton
            icon={{ ios: 'ticket', android: 'confirmation_number' }}
            label="Join a trip with a code"
            onPress={() => router.push('/join')}
          />
        </View>
        {live ? <Stories tripId={live.id} /> : null}
        <SegmentedControl options={segments} value={group} onChange={pick} />
      </SafeAreaView>
      {trips.isPending ? (
        <View style={styles.page}>
          <Loading />
        </View>
      ) : (
        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={() => pager.current?.scrollTo({ x: index * width, animated: false })}
          onScroll={onScroll}
          scrollEventThrottle={32}
          style={styles.screen}
        >
          {segments.map((segment) => (
            <Page key={segment.value} group={segment.value} width={width} />
          ))}
        </ScrollView>
      )}
      {isEmpty ? null : <NewTripButton />}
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
  header: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.md,
    gap: space.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  title: {
    flex: 1,
  },
  page: {
    padding: space.lg,
    paddingTop: 0,
    paddingBottom: 140,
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
