import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import {
  clusterPhotos,
  legFor,
  useAddPhotos,
  useDayJourney,
  useSessionAction,
  useStartDay,
} from '@/features/journey';
import { useCanEdit, useDays, usePlaces, useStops, useTrip } from '@/features/planning';
import { toIso } from '@/lib/dates';
import { useLocationAccess } from '@/lib/location-access';
import { pickPhotos, takePhoto, type Picked } from '@/lib/media';
import { formatDistance, formatDuration } from '@/lib/units';
import { DayStrip } from '@/screens/plan/day-strip';
import {
  Button,
  EmptyState,
  IconButton,
  JourneyMap,
  Skeleton,
  Text,
  legColors,
  shadow,
  space,
  toast,
  useTheme,
} from '@/ui';

import { Banner } from './banner';
import { Controls } from './controls';
import { LegRow } from './leg-row';
import { PhotoGrid } from './photo-grid';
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
  const addPhotos = useAddPhotos(tripId);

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
  const openPhoto = (id: string) =>
    router.push({ pathname: '/trip/[tripId]/photo/[photoId]', params: { tripId, photoId: id } });
  const openLeg = (id: string) =>
    router.push({ pathname: '/trip/[tripId]/leg/[legId]', params: { tripId, legId: id } });
  const place = (picked: Picked[]) => {
    const point = journey.last;
    if (!session || !point || picked.length === 0) {
      if (picked.length > 0) toast('Start walking first, then add photos along the way.');
      return;
    }
    addPhotos.mutate(
      picked.map((photo, index) => ({
        ...photo,
        sessionId: session.id,
        lat: point.lat,
        lng: point.lng,
        takenAt: new Date(Date.parse(point.at) + index * 1000).toISOString(),
      })),
      {
        onSuccess: (added) =>
          toast(added.length === 1 ? 'Photo pinned to your route' : `${added.length} photos pinned`),
        onError: () => toast("Couldn't add the photos. Please try again.", { isError: true }),
      },
    );
  };
  const photoCount = (index: number) =>
    journey.photos.filter((photo) => legFor(legs, photo.takenAt)?.index === index).length;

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
        photos={clusterPhotos(journey.photos).map((cluster) => ({
          ...cluster,
          count: cluster.photoIds.length,
        }))}
        onPhoto={openPhoto}
        head={journey.head}
        focus={dayId}
        inset={peek}
      />
      {session?.status === 'active' && canEdit ? (
        <View style={[styles.camera, { bottom: peek + space.md }]}>
          <IconButton
            icon={{ ios: 'camera.fill', android: 'photo_camera' }}
            label="Take a photo"
            onPress={async () => place(await takePhoto())}
          />
        </View>
      ) : null}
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
              onReplay={() =>
                router.push({ pathname: '/trip/[tripId]/replay', params: { tripId, sessionId: session?.id } })
              }
            />
            {when === 'today' && canEdit && trip.data.status === 'active' ? (
              <Button
                title="Check in"
                variant="secondary"
                onPress={() => router.push({ pathname: '/trip/[tripId]/check-in', params: { tripId } })}
              />
            ) : null}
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
                    photos={photoCount(leg.index)}
                    onPress={() => openLeg(leg.id)}
                  />
                ))}
              </View>
            ) : null}
            {session ? (
              <View style={styles.photos}>
                <View style={styles.header}>
                  <Text variant="headline" style={styles.grow}>
                    Photos
                  </Text>
                  {canEdit && journey.last ? (
                    <Button
                      title="Add photos"
                      variant="ghost"
                      size="sm"
                      onPress={async () => place(await pickPhotos())}
                    />
                  ) : null}
                </View>
                {journey.photos.length > 0 ? (
                  <PhotoGrid photos={journey.photos} onOpen={openPhoto} />
                ) : (
                  <Text variant="callout" tone="muted">
                    {session.status === 'ended'
                      ? 'No photos this day. Add some and they pin to your route.'
                      : 'Photos you take on the way pin to the map.'}
                  </Text>
                )}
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
    gap: space.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grow: {
    flex: 1,
  },
  camera: {
    position: 'absolute',
    left: space.lg,
    borderRadius: 999,
    boxShadow: shadow.card,
  },
});
