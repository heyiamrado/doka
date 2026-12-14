import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useCandidates, type Candidate } from '@/features/gamification';
import { useTrips, type Trip } from '@/features/planning';
import { useRunCheckIn } from '@/screens/check-in';
import { CandidateRow } from '@/screens/check-in/candidate-row';
import { Button, Card, EmptyState, JourneyMap, Screen, Skeleton, Text, radius, space } from '@/ui';

import { FeaturedCard, featuredWidth } from './featured-card';

function Nearby({ trip }: { trip: Trip }) {
  const { isLoading, featured, planned, nearby, position } = useCandidates(trip.id);
  const { run, busy } = useRunCheckIn(trip.id, (id) =>
    router.push({ pathname: '/trip/[tripId]/check-in', params: { tripId: trip.id, doneId: id } }),
  );
  const open = (placeId: string) =>
    router.push({ pathname: '/trip/[tripId]/place/[placeId]', params: { tripId: trip.id, placeId } });
  const openJourney = () => router.push({ pathname: '/trip/[tripId]/journey', params: { tripId: trip.id } });

  if (isLoading) return <Skeleton height={280} />;

  const pins = [...featured, ...planned, ...nearby].filter(
    (item, index, all) => all.findIndex((other) => other.place.id === item.place.id) === index,
  );
  const list = (title: string, items: Candidate[]) =>
    items.length > 0 ? (
      <Card>
        <Text variant="headline">{title}</Text>
        {items.map((candidate) => (
          <CandidateRow
            key={candidate.place.id}
            candidate={candidate}
            isBusy={busy === candidate.place.id}
            onCheckIn={() => run(candidate)}
            onOpen={() => open(candidate.place.id)}
          />
        ))}
      </Card>
    ) : null;

  return (
    <>
      <View style={styles.map}>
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
          }))}
          head={position}
          focus={`${trip.id}:${position ? 'here' : 'none'}`}
          inset={0}
          isStatic
        />
      </View>
      {featured.length > 0 ? (
        <View style={styles.section}>
          <View>
            <Text variant="headline">Featured in {trip.destination.split(',')[0]}</Text>
            <Text variant="caption" tone="muted">
              Hand-picked highlights for your trip
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={featuredWidth + space.md}
            decelerationRate="fast"
            contentContainerStyle={styles.featured}
            style={styles.bleed}
          >
            {featured.map((candidate) => (
              <FeaturedCard
                key={candidate.place.id}
                candidate={candidate}
                onOpen={() => open(candidate.place.id)}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
      {position ? null : (
        <Card>
          <Text variant="headline">Where are you?</Text>
          <Text variant="callout" tone="muted">
            Start your day on the Journey tab so Doka can find places around you.
          </Text>
          <Button title="Open journey" variant="secondary" size="sm" onPress={openJourney} />
        </Card>
      )}
      {list("Today's plan", planned)}
      {list('Nearby', nearby)}
    </>
  );
}

export function Explore() {
  const trips = useTrips();
  const active = trips.data?.find((trip) => trip.status === 'active');

  return (
    <Screen title="Explore">
      {trips.isPending ? <Skeleton height={280} /> : null}
      {trips.data && !active ? (
        <EmptyState
          title="No trip on right now"
          message="When a trip is happening, places around you show up here and you can check in."
          pose="explore"
        />
      ) : null}
      {active ? <Nearby trip={active} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: space.sm,
  },
  bleed: {
    marginHorizontal: -space.lg,
  },
  featured: {
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
  map: {
    height: 220,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
});
