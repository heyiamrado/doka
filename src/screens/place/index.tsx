import { format, formatDistanceToNowStrict } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { scoreCheckIn, totalPoints, useCandidates } from '@/features/gamification';
import { useCheckIns } from '@/features/journey';
import { useDays, useMembers, useStops } from '@/features/planning';
import { formatDistance } from '@/lib/units';
import { useRunCheckIn } from '@/screens/check-in';
import { lineLabel } from '@/screens/check-in/lines';
import { reasonText } from '@/screens/check-in/reason';
import { categories } from '@/screens/stop/category';
import { PlaceIcon } from '@/screens/stop/place-icon';

import { PlaceDetails } from './details';
import {
  Button,
  Card,
  EmptyState,
  Icon,
  JourneyMap,
  Skeleton,
  StatRow,
  Text,
  gold,
  radius,
  space,
  useTheme,
} from '@/ui';

import { Fact } from './fact';
import { PlaceBackdrop } from './hero';
import { placePhoto } from './image';
import { Moments } from './moments';
import { Parallax, heroHeight } from './parallax';
import { Report } from './report';
import { TopBar } from './top-bar';

export function PlaceDetail({ tripId, placeId }: { tripId: string; placeId: string }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { isLoading, find, position } = useCandidates(tripId);
  const checkIns = useCheckIns(tripId);
  const members = useMembers(tripId);
  const stops = useStops(tripId);
  const days = useDays(tripId);
  const [now] = useState(() => new Date());
  const { run, busy } = useRunCheckIn(tripId, (id) =>
    router.push({ pathname: '/trip/[tripId]/check-in', params: { tripId, doneId: id } }),
  );
  const candidate = find(placeId);
  const scroll = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });

  if (isLoading || !checkIns.data || !stops.data || !days.data) {
    return (
      <View style={[styles.loading, { paddingTop: insets.top + space.xl }]}>
        <Skeleton height={300} />
        <Skeleton height={120} />
      </View>
    );
  }
  if (!candidate)
    return <EmptyState title="Place not found" message="It may have been removed." pose="oops" />;

  const { place, stop, distance, reason } = candidate;
  const isFeatured = !!place.blurb;
  const photo = placePhoto(place.image);
  const block = reasonText(candidate);
  const visits = checkIns.data.filter((item) => item.placeId === place.id);
  const nameOf = (userId: string) =>
    members.data?.find((member) => member.userId === userId)?.name ?? 'A friend';
  const planned = stops.data
    .filter((item) => item.placeId === place.id)
    .map((item) => ({ stop: item, date: days.data.find((day) => day.id === item.dayId)?.date }));
  const preview = scoreCheckIn({
    category: place.category,
    isFirstVisit: !candidate.lastAt,
    isPlanned: !!stop,
    plannedTime: stop?.time,
    at: now,
  });

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Parallax scroll={scroll}>
        <PlaceBackdrop place={place} />
        {photo ? (
          <Text variant="caption" style={styles.credit}>
            Photo: {photo.credit}
          </Text>
        ) : null}
      </Parallax>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
      >
        <View style={styles.spacer} />
        <View style={[styles.sheet, { backgroundColor: colors.bg }]}>
          <View style={styles.title}>
            {isFeatured ? (
              <View style={styles.featured}>
                <Text variant="caption" style={styles.featuredText}>
                  ★ Featured
                </Text>
              </View>
            ) : null}
            <Text variant="display">{place.name}</Text>
            {place.blurb ? (
              <Text variant="body" tone="muted">
                {place.blurb}
              </Text>
            ) : null}
            <View style={styles.facts}>
              <Fact
                icon={<PlaceIcon category={place.category} color={colors.primary} size={18} />}
                label="Category"
                value={categories[place.category].label}
              />
              <Fact
                icon={
                  <Icon
                    name={{ ios: 'mappin.and.ellipse', android: 'location_on' }}
                    size={18}
                    color={colors.primary}
                  />
                }
                label="City"
                value={place.city}
              />
            </View>
          </View>
          <PlaceDetails place={place} />
          <Card>
            <StatRow
              items={[
                {
                  label: 'Away',
                  value: distance !== undefined ? formatDistance(distance) : '—',
                  icon: { ios: 'figure.walk', android: 'directions_walk' },
                },
                {
                  label: 'Check-in range',
                  value: `${place.radius} m`,
                  icon: { ios: 'scope', android: 'my_location' },
                },
                {
                  label: 'You could earn',
                  value: `+${totalPoints(preview)}`,
                  icon: { ios: 'star.fill', android: 'star' },
                },
              ]}
            />
            <View style={styles.chips}>
              {preview.map((line) => (
                <View key={line.key} style={[styles.chip, { backgroundColor: colors.primarySoft }]}>
                  <Text variant="caption" tone="primary">
                    {lineLabel(line.key, place)} +{line.points}
                  </Text>
                </View>
              ))}
            </View>
          </Card>

          <Card>
            <Text variant="headline">On your plan</Text>
            {planned.length === 0 ? (
              <Text variant="callout" tone="muted">
                Not on your plan. Check in here and Doka will offer to add it.
              </Text>
            ) : (
              planned.map(({ stop: item, date }) => (
                <View key={item.id} style={styles.row}>
                  <Icon
                    name={
                      item.visit === 'arrived'
                        ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
                        : { ios: 'calendar', android: 'event' }
                    }
                    size={20}
                    color={item.visit === 'arrived' ? colors.success : colors.primary}
                  />
                  <Text variant="body" style={styles.grow}>
                    {date ? format(date, 'EEE, MMM d') : 'A day'}
                    {item.time ? ` at ${item.time}` : ''}
                  </Text>
                  <Text variant="caption" tone={item.visit === 'arrived' ? 'success' : 'muted'}>
                    {item.visit === 'arrived' ? 'Arrived' : item.visit === 'skipped' ? 'Skipped' : 'Planned'}
                  </Text>
                </View>
              ))
            )}
          </Card>

          <Card>
            <Text variant="headline">Check-ins here</Text>
            {visits.length === 0 ? (
              <Text variant="callout" tone="muted">
                Nobody from your trip has checked in here yet. Be the first!
              </Text>
            ) : (
              visits.map((item) => (
                <View key={item.id} style={styles.row}>
                  <Text variant="body" style={styles.grow}>
                    {nameOf(item.userId)}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {formatDistanceToNowStrict(item.at)} ago · +{totalPoints(item.points)}
                  </Text>
                </View>
              ))
            )}
          </Card>

          <View style={styles.map}>
            <JourneyMap
              lines={[]}
              gaps={[]}
              flags={[]}
              photos={[]}
              pins={[{ id: place.id, lat: place.lat, lng: place.lng, label: place.name }]}
              head={position}
              focus={place.id}
              inset={0}
              isStatic
            />
          </View>
          <Moments placeId={place.id} />
          {place.id.startsWith('doka:') ? <Report placeId={place.id} /> : null}
        </View>
      </Animated.ScrollView>
      <TopBar placeId={place.id} />

      <View
        style={[
          styles.bar,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            paddingBottom: insets.bottom + space.md,
          },
        ]}
      >
        {reason ? (
          <View style={styles.row}>
            <Icon
              name={{ ios: 'exclamationmark.circle', android: 'error_outline' }}
              size={18}
              color={colors.warning}
            />
            <Text variant="callout" tone="warning" style={styles.grow} accessibilityLabel={block?.spoken}>
              {block?.title}
            </Text>
          </View>
        ) : (
          <Button
            title={`Check in · +${totalPoints(preview)} pts`}
            variant={isFeatured ? 'gold' : 'primary'}
            loading={busy === place.id}
            onPress={() => run(candidate)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    padding: space.lg,
    gap: space.lg,
  },
  spacer: {
    height: heroHeight - 28,
  },
  featured: {
    alignSelf: 'flex-start',
    marginBottom: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: gold.base,
    backgroundColor: gold.night,
  },
  featuredText: {
    color: gold.light,
    fontWeight: '700',
  },
  credit: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    marginBottom: 36,
    marginRight: space.lg,
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
  },
  sheet: {
    marginTop: -28,
    paddingTop: space.xl,
    paddingHorizontal: space.lg,
    gap: space.lg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  title: {
    gap: space.xs,
  },
  facts: {
    flexDirection: 'row',
    gap: space.md,
    marginTop: space.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xs,
  },
  chip: {
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
  map: {
    height: 200,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
