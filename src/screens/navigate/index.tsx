import { format } from 'date-fns';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { getDistance } from 'geolib';
import { Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePosition } from '@/features/journey';
import { usePlaces, useStop, useUpdateStop } from '@/features/planning';
import { useDirections } from '@/features/routing';
import { askLocation, usePreciseGps } from '@/lib/gps';
import { useLocationAccess } from '@/lib/location-access';
import { formatDistance, formatDuration } from '@/lib/units';
import { Button, Icon, NavMap, Skeleton, Text, radius, shadow, space, toast, useTheme } from '@/ui';

import { turnIcon } from './turn';
import { PlaceIcon } from '@/screens/stop/place-icon';
import { categories } from '@/screens/stop/category';

const panel = 196;

export function Navigate({ tripId, stopId }: { tripId: string; stopId: string }) {
  useKeepAwake();
  usePreciseGps();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const stop = useStop(tripId, stopId);
  const places = usePlaces();
  const update = useUpdateStop(tripId);
  const access = useLocationAccess((state) => state.access);
  const here = usePosition();
  const place = places.data?.find((item) => item.id === stop.data?.placeId);
  const target = place ?? { lat: 0, lng: 0, name: '', radius: 0 };
  const way = useDirections(here, target, target.name);

  if (!stop.data || !place) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top + space.lg }]}>
        <Skeleton height={120} />
      </View>
    );
  }

  const away = here ? getDistance(here, place) : undefined;
  const isThere = away !== undefined && away <= Math.max(place.radius, 50);
  const next = way.data?.steps.slice(1).find((step) => !here || getDistance(here, step.at) > 20);
  const toNext = here && next ? getDistance(here, next.at) : undefined;
  const eta = way.data ? format(way.dataUpdatedAt + way.data.seconds * 1000, 'HH:mm') : undefined;

  const arrive = () =>
    update.mutate(
      { id: stopId, changes: { visit: 'arrived' } },
      {
        onSuccess: () => {
          toast(`You made it to ${place.name}`, { pose: 'cheer' });
          router.back();
        },
      },
    );

  const headline = () => {
    if (!here) return access === 'denied' ? 'Location is off' : 'Finding you…';
    if (isThere) return `You're at ${place.name}`;
    if (way.isError && !way.data) return "Can't load directions";
    return next?.text ?? 'Finding the way…';
  };

  return (
    <View style={styles.screen}>
      <NavMap
        here={here}
        path={way.data?.path}
        target={{
          id: stopId,
          lat: place.lat,
          lng: place.lng,
          label: place.name,
          glyph: <PlaceIcon category={place.category} color="#ffffff" size={20} />,
          tint: categories[place.category].tint,
        }}
        inset={panel}
      />
      <View
        style={[
          styles.instruction,
          { top: insets.top + space.sm, backgroundColor: colors.primary, boxShadow: shadow.sheet },
        ]}
        accessibilityLiveRegion="polite"
      >
        <Icon name={turnIcon(isThere ? undefined : next)} size={32} color={colors.onPrimary} />
        <View style={styles.grow}>
          {toNext !== undefined && !isThere ? (
            <Text variant="title" tone="onPrimary" style={styles.figure}>
              {formatDistance(toNext)}
            </Text>
          ) : null}
          <Text variant="headline" tone="onPrimary" numberOfLines={2}>
            {headline()}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.panel,
          {
            backgroundColor: colors.surface,
            paddingBottom: insets.bottom + space.md,
            boxShadow: shadow.sheet,
          },
        ]}
      >
        <View style={styles.summary}>
          <View style={styles.grow}>
            <Text variant="headline" numberOfLines={1}>
              {place.name}
            </Text>
            <Text variant="callout" tone="muted" style={styles.figure}>
              {way.data && !isThere
                ? `${formatDuration(way.data.seconds)} · ${formatDistance(way.data.meters)} · arrive ${eta}`
                : away !== undefined
                  ? `${formatDistance(away)} away`
                  : ' '}
            </Text>
          </View>
        </View>
        {!here ? (
          <Button
            title={access === 'denied' ? 'Open Settings' : 'Use my location'}
            onPress={() => (access === 'denied' ? Linking.openSettings() : askLocation())}
          />
        ) : way.isError && !way.data ? (
          <Button title="Try again" variant="secondary" onPress={() => way.refetch()} />
        ) : null}
        <View style={styles.actions}>
          <Button title="End" variant="ghost" style={styles.grow} onPress={() => router.back()} />
          {isThere && !stop.data.visit ? (
            <Button title="Arrived" style={styles.grow} loading={update.isPending} onPress={arrive} />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  instruction: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  grow: {
    flex: 1,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: panel,
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
});
