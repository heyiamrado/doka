import Slider from '@react-native-community/slider';
import { format } from 'date-fns';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import {
  activeSeconds,
  distanceOf,
  segmentsOf,
  useCheckIns,
  usePhotos,
  useSessions,
  useTrack,
  type Photo,
} from '@/features/journey';
import { useDays, usePlaces } from '@/features/planning';
import { formatDistance } from '@/lib/units';
import {
  Button,
  Card,
  ChipGroup,
  EmptyState,
  JourneyMap,
  SegmentedControl,
  Skeleton,
  Text,
  radius,
  shadow,
  space,
  useTheme,
} from '@/ui';

import { usePlayer } from './use-player';

const speeds = [1, 2, 4].map((value) => ({ value, label: `${value}×` }));

export function Replay({ tripId, sessionId }: { tripId: string; sessionId?: string }) {
  const { colors } = useTheme();
  const sessions = useSessions(tripId);
  const days = useDays(tripId);
  const places = usePlaces();
  const checkIns = useCheckIns(tripId);
  const photos = usePhotos(tripId);
  const recorded = (sessions.data ?? []).filter((session) => session.status === 'ended');
  const [picked, setPicked] = useState(sessionId);
  const session = recorded.find((item) => item.id === picked) ?? recorded.at(-1);
  const track = useTrack(tripId, session?.id);
  const points = track.data ?? [];
  const [index, setIndex] = useState(0);
  const [popup, setPopup] = useState<Photo>();
  const shown = useRef(new Set<string>());
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dayPhotos = (photos.data ?? [])
    .filter((photo) => photo.sessionId === session?.id)
    .sort((a, b) => a.takenAt.localeCompare(b.takenAt));

  const onStep = (step: number) => {
    setIndex(step);
    const at = points[step]?.at;
    const due = at && dayPhotos.find((photo) => photo.takenAt <= at && !shown.current.has(photo.id));
    if (!due) return;
    shown.current.add(due.id);
    setPopup(due);
    clearTimeout(hide.current);
    hide.current = setTimeout(() => setPopup(undefined), 1500);
  };
  const player = usePlayer(points.length, activeSeconds(points), onStep);

  if (sessions.isPending || days.isPending || places.isPending || (session && track.isPending)) {
    return (
      <View style={styles.loading}>
        <Skeleton height={360} />
      </View>
    );
  }
  if (!session) {
    return (
      <EmptyState
        title="Nothing to replay yet"
        message="Record a day on the Journey tab and end it to watch it back here."
        pose="explore"
      />
    );
  }

  const done = points.slice(0, index + 1);
  const head = points[index];
  const placeById = new Map((places.data ?? []).map((place) => [place.id, place]));
  const flags = (checkIns.data ?? [])
    .filter((checkIn) => checkIn.sessionId === session.id && !!head && checkIn.at <= head.at)
    .flatMap((checkIn) => {
      const place = placeById.get(checkIn.placeId);
      return place ? [{ id: checkIn.id, lat: place.lat, lng: place.lng, label: place.name }] : [];
    });
  const dateOf = (dayId: string) => days.data?.find((day) => day.id === dayId)?.date;
  const restart = (id: string) => {
    player.seek(0);
    setIndex(0);
    shown.current.clear();
    setPicked(id);
  };
  const seek = (ratio: number) => {
    const step = Math.round(ratio * Math.max(points.length - 1, 0));
    const at = points[step]?.at ?? '';
    player.seek(ratio);
    setIndex(step);
    shown.current = new Set(dayPhotos.filter((photo) => photo.takenAt <= at).map((photo) => photo.id));
  };

  return (
    <View style={styles.screen}>
      <View style={styles.map}>
        <JourneyMap
          lines={[
            { id: 'route', color: colors.sky, segments: segmentsOf(points) },
            { id: 'done', color: colors.primary, segments: segmentsOf(done) },
          ]}
          gaps={[]}
          flags={flags}
          pins={[]}
          photos={[]}
          head={head}
          focus={session.id}
          inset={0}
        />
        {popup ? (
          <Animated.View
            entering={FadeInDown.duration(200)}
            exiting={FadeOut.duration(200)}
            style={[styles.popup, { backgroundColor: colors.surface, boxShadow: shadow.raised }]}
          >
            <Image source={popup.uri} style={styles.thumb} contentFit="cover" />
            <Text variant="callout" numberOfLines={2} style={styles.grow}>
              {popup.caption ?? format(popup.takenAt, 'HH:mm')}
            </Text>
          </Animated.View>
        ) : null}
      </View>
      <Card style={styles.panel}>
        {recorded.length > 1 ? (
          <ChipGroup
            options={recorded.map((item) => {
              const date = dateOf(item.dayId);
              return { value: item.id, label: date ? format(date, 'EEE d') : 'Day' };
            })}
            selected={[session.id]}
            onChange={([id]) => id && restart(id)}
          />
        ) : null}
        <View style={styles.row}>
          <Text variant="title" style={styles.number}>
            {head ? format(head.at, 'HH:mm') : '--:--'}
          </Text>
          <Text variant="callout" tone="muted" style={styles.grow}>
            {formatDistance(distanceOf(segmentsOf(done)))} of {formatDistance(distanceOf(segmentsOf(points)))}
          </Text>
        </View>
        <Slider
          value={points.length > 1 ? index / (points.length - 1) : 0}
          onSlidingComplete={seek}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.fill}
          thumbTintColor={colors.primary}
          accessibilityLabel="Replay position"
        />
        <View style={styles.row}>
          <Button
            title={
              player.isPlaying ? 'Pause' : index >= points.length - 1 && index > 0 ? 'Play again' : 'Play'
            }
            style={styles.grow}
            onPress={player.isPlaying ? player.pause : player.play}
          />
          <View style={styles.speed}>
            <SegmentedControl options={speeds} value={player.speed} onChange={player.changeSpeed} />
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    padding: space.lg,
  },
  map: {
    flex: 1,
  },
  popup: {
    position: 'absolute',
    top: space.lg,
    left: space.lg,
    right: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    borderRadius: radius.md,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
  },
  panel: {
    margin: space.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  number: {
    fontVariant: ['tabular-nums'],
  },
  grow: {
    flex: 1,
  },
  speed: {
    width: 150,
  },
});
