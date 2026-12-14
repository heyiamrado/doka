import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import { useDayJourney, useSessionAction, useStartDay } from '@/features/journey';
import { useCanEdit, useDays, usePlaces, useStops, useTrip } from '@/features/planning';
import { toIso } from '@/lib/dates';
import { useLocationAccess } from '@/lib/location-access';
import { formatDistance, formatDuration } from '@/lib/units';
import { DayStrip } from '@/screens/plan/day-strip';
import { Button, EmptyState, JourneyMap, Skeleton, Text, legColors, space, toast, useTheme } from '@/ui';

import { Banner } from './banner';
import { Controls } from './controls';
import { LegRow } from './leg-row';
import { Stats } from './stats';

const peek = 250;
const snapPoints = [peek, '55%', '90%'];

export function Journey({ tripId }: { tripId: string }) {
  const { colors } = useTheme();
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const canEdit = useCanEdit(tripId);
  const access = useLocationAccess((state) => state.access);
  const [picked, setPicked] = useState<string>();
  const today = toIso(new Date());
  const dayId = picked ?? days.data?.find((day) => day.date === today)?.id ?? days.data?.[0]?.id ?? '';
  const journey = useDayJourney(tripId, dayId);
  const start = useStartDay(tripId);
  const act = useSessionAction(tripId);

  useEffect(() => {
    if (journey.wasClosed) toast('Route paused while the app was closed');
  }, [journey.wasClosed]);

  if (journey.isError) {
    return (
      <EmptyState
        title="Couldn't load your journey"
        message="Check your connection and try again."
        pose="oops"
      >
        <Button title="Try again" onPress={journey.refetch} />
      </EmptyState>
    );
  }
  if (!trip.data || !days.data || !stops.data || !places.data || journey.isLoading) {
    return (
      <View style={styles.loading}>
        <Skeleton height={360} />
        <Skeleton height={120} />
      </View>
    );
  }

  const day = days.data.find((item) => item.id === dayId);
  const when = !day || day.date < today ? 'past' : day.date > today ? 'future' : 'today';
  const placeById = new Map(places.data.map((place) => [place.id, place]));
  const pins = stops.data
    .filter((stop) => stop.dayId === dayId)
    .flatMap((stop) => {
      const place = placeById.get(stop.placeId);
      return place ? [{ id: stop.id, lat: place.lat, lng: place.lng, label: place.name }] : [];
    });
  const { session, legs } = journey;
  const color = (index: number) => legColors[index % legColors.length] ?? colors.primary;
  const lines = legs.map((leg) => ({ id: leg.id, color: color(leg.index), segments: leg.segments }));
  const gaps = legs.flatMap((leg) =>
    leg.segments.slice(1).flatMap((segment, index) => {
      const end = leg.segments[index]?.at(-1);
      const begin = segment[0];
      return end && begin ? [[end, begin]] : [];
    }),
  );
  const flags = journey.checkIns.flatMap((checkIn) => {
    const place = placeById.get(checkIn.placeId);
    return place ? [{ id: checkIn.id, lat: place.lat, lng: place.lng, label: place.name }] : [];
  });
  const name = (placeId: string | undefined, fallback: string) =>
    (placeId && placeById.get(placeId)?.name) ?? fallback;
  const isOpen = !!session && session.status !== 'ended';

  const askAccess = () => router.push({ pathname: '/trip/[tripId]/location', params: { tripId, dayId } });
  const startDay = () => {
    if (access !== 'granted') return askAccess();
    start.mutate(dayId, {
      onError: (error) => toast(error.message || "Couldn't start the day.", { isError: true }),
    });
  };
  const run = (action: 'pause' | 'resume' | 'end') =>
    session &&
    act.mutate(
      { session, action },
      {
        onSuccess: () => {
          if (action === 'end') toast('Day saved. Nice walk!', { pose: 'cheer' });
        },
        onError: () => toast("Couldn't update the day. Please try again.", { isError: true }),
      },
    );
  const endDay = () => {
    if (Platform.OS === 'web') return run('end');
    Alert.alert('End the day?', 'Doka stops drawing and saves the route.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End day', style: 'destructive', onPress: () => run('end') },
    ]);
  };

  return (
    <View style={styles.screen}>
      <JourneyMap
        lines={lines}
        gaps={gaps}
        flags={flags}
        pins={pins}
        head={journey.head}
        focus={dayId}
        inset={peek}
      />
      {isOpen ? (
        <Banner
          isPaused={session.status === 'paused'}
          label={`${formatDistance(journey.distance)} · ${formatDuration(journey.seconds)}`}
        />
      ) : null}
      <BottomSheet
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        backgroundStyle={{ backgroundColor: colors.surface }}
        handleIndicatorStyle={{ backgroundColor: colors.border }}
      >
        <BottomSheetScrollView contentContainerStyle={styles.sheet}>
          <DayStrip
            days={days.data}
            value={dayId}
            caption={(item) => (item.date === today ? 'Today' : item.date > today ? 'Ahead' : 'Past')}
            onChange={setPicked}
          />
          <View style={styles.body}>
            <Controls
              session={session}
              when={when}
              canRecord={canEdit}
              access={access}
              isAtEnd={journey.isAtEnd}
              isBusy={start.isPending || act.isPending}
              onStart={startDay}
              onPause={() => run('pause')}
              onResume={() => run('resume')}
              onEnd={endDay}
              onAccess={askAccess}
            />
            {session ? (
              <Stats
                distance={journey.distance}
                seconds={journey.seconds}
                legs={legs.length}
                checkIns={journey.checkIns.length}
              />
            ) : null}
            {legs.length > 0 ? (
              <View>
                <Text variant="headline">Legs</Text>
                {legs.map((leg) => (
                  <LegRow
                    key={leg.id}
                    leg={leg}
                    color={color(leg.index)}
                    from={name(leg.from, 'Start')}
                    to={name(leg.to, session?.status === 'ended' ? 'End' : 'Now')}
                  />
                ))}
              </View>
            ) : null}
            {session ? (
              <View style={styles.photos}>
                <Text variant="headline">Photos</Text>
                <Text variant="callout" tone="muted">
                  Photos you take on the way will pin to the map.
                </Text>
              </View>
            ) : null}
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    padding: space.lg,
    gap: space.md,
  },
  sheet: {
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  body: {
    paddingHorizontal: space.lg,
    gap: space.lg,
  },
  photos: {
    gap: space.xs,
  },
});
