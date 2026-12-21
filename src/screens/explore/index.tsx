import { router } from 'expo-router';
import { useState } from 'react';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Linking, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCandidates, type Candidate } from '@/features/gamification';
import { useTrips, type Trip } from '@/features/planning';
import { useRunCheckIn } from '@/screens/check-in';
import { PlaceIcon } from '@/screens/stop/place-icon';
import { askLocation } from '@/lib/gps';
import { useLocationAccess } from '@/lib/location-access';
import {
  Button,
  EmptyState,
  Icon,
  JourneyMap,
  Screen,
  Section,
  Skeleton,
  Text,
  radius,
  space,
  tabBarGap,
  tabBarHeight,
  toast,
  useTheme,
} from '@/ui';

import { FeaturedCard, featuredWidth } from './featured-card';
import { NearRow } from './near-row';
import { PlanRow } from './plan-row';
import { categories } from '@/screens/stop/category';

function Nearby({ trip }: { trip: Trip }) {
  const { isLoading, city, featured, planned, nearby, position } = useCandidates(trip.id);
  const { run, busy } = useRunCheckIn(trip.id, (id) =>
    router.push({ pathname: '/trip/[tripId]/check-in', params: { tripId: trip.id, doneId: id } }),
  );
  const open = (placeId: string) =>
    router.push({ pathname: '/trip/[tripId]/place/[placeId]', params: { tripId: trip.id, placeId } });
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const bar = insets.bottom + tabBarGap + tabBarHeight;
  const half = Math.round(height * 0.5);
  const sheetTop = useSharedValue(height - half);
  const [snap, setSnap] = useState(1);
  const inset = snap === 0 ? bar + 96 : half;
  const access = useLocationAccess((state) => state.access);
  const locate = async () => {
    if (access === 'denied') return Linking.openSettings();
    if ((await askLocation()) !== 'granted') toast('Location is off. You can turn it on in Settings.');
  };

  if (isLoading)
    return (
      <View style={[styles.loading, { paddingTop: insets.top + space.xl }]}>
        <Skeleton height={280} />
      </View>
    );

  const pins = [...featured, ...planned, ...nearby].filter(
    (item, index, all) => all.findIndex((other) => other.place.id === item.place.id) === index,
  );
  const props = (candidate: Candidate) => ({
    candidate,
    isBusy: busy === candidate.place.id,
    onCheckIn: () => run(candidate),
    onOpen: () => open(candidate.place.id),
  });

  return (
    <View style={styles.screen}>
      <JourneyMap
        lines={[]}
        gaps={[]}
        flags={[]}
        photos={[]}
        pins={pins.map(({ place }) => ({
          id: place.id,
          lat: place.lat,
          lng: place.lng,
          label: place.name,
          isFeatured: !!place.blurb,
          glyph: <PlaceIcon category={place.category} color="#ffffff" size={place.blurb ? 20 : 16} />,
          tint: categories[place.category].tint,
        }))}
        onPin={open}
        head={position}
        focus={`${trip.id}:${position ? 'here' : 'none'}`}
        inset={inset}
        sheetTop={sheetTop}
      />
      <BottomSheet
        index={1}
        snapPoints={[bar + 96, '50%', '92%']}
        animatedPosition={sheetTop}
        onAnimate={(_, to) => setSnap(to)}
        enableDynamicSizing={false}
        backgroundStyle={{ backgroundColor: colors.bg }}
        handleIndicatorStyle={{ backgroundColor: colors.border }}
      >
        <BottomSheetScrollView contentContainerStyle={[styles.sheet, { paddingBottom: bar + space.lg }]}>
          {featured.length > 0 ? (
            <Section title={`Featured in ${city}`}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={featuredWidth + space.md}
                decelerationRate="fast"
                contentContainerStyle={styles.featured}
                style={styles.bleed}
              >
                {featured.map((candidate, index) => (
                  <FeaturedCard
                    key={candidate.place.id}
                    candidate={candidate}
                    index={index}
                    onOpen={() => open(candidate.place.id)}
                  />
                ))}
              </ScrollView>
            </Section>
          ) : null}
          {position ? null : (
            <View style={[styles.locate, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Icon
                name={{ ios: 'location.slash', android: 'location_off' }}
                size={20}
                color={colors.textMuted}
              />
              <Text variant="callout" tone="muted" style={styles.grow}>
                {access === 'denied'
                  ? 'Location is off in Settings'
                  : 'Turn on location to see places near you'}
              </Text>
              <Button
                title={access === 'denied' ? 'Settings' : 'Turn on'}
                variant="secondary"
                size="sm"
                onPress={locate}
              />
            </View>
          )}
          {planned.length > 0 ? (
            <Section title="Today's plan">
              <View>
                {planned.map((candidate, index) => (
                  <PlanRow
                    key={candidate.place.id}
                    {...props(candidate)}
                    isLast={index === planned.length - 1}
                  />
                ))}
              </View>
            </Section>
          ) : null}
          {nearby.length > 0 ? (
            <Section title="Nearby">
              <View>
                {nearby.map((candidate) => (
                  <NearRow key={candidate.place.id} {...props(candidate)} />
                ))}
              </View>
            </Section>
          ) : null}
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

export function Explore() {
  const trips = useTrips();
  const active = trips.data?.find((trip) => trip.status === 'active');

  if (active) return <Nearby trip={active} />;
  return (
    <Screen title="Explore">
      {trips.isPending ? <Skeleton height={280} /> : null}
      {trips.data ? (
        <EmptyState
          title="No trip on right now"
          message="When a trip is happening, places around you show up here and you can check in."
          pose="explore"
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    padding: space.lg,
  },
  sheet: {
    paddingHorizontal: space.lg,
    gap: space.lg,
  },
  locate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  grow: {
    flex: 1,
  },
  bleed: {
    marginHorizontal: -space.lg,
  },
  featured: {
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.xl,
  },
});
