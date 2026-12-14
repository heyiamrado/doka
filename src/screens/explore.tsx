import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCandidates } from '@/features/gamification';
import { useTrips, type Trip } from '@/features/planning';
import { Button, Card, EmptyState, JourneyMap, Screen, Skeleton, Text, radius } from '@/ui';

import { CandidateRow } from './check-in/candidate-row';
import { useRunCheckIn } from './check-in';

function Nearby({ trip }: { trip: Trip }) {
  const { isLoading, planned, nearby, position } = useCandidates(trip.id);
  const { run, busy } = useRunCheckIn(trip.id, (id) =>
    router.push({ pathname: '/trip/[tripId]/check-in', params: { tripId: trip.id, doneId: id } }),
  );
  const all = [...planned, ...nearby];
  const openJourney = () => router.push({ pathname: '/trip/[tripId]/journey', params: { tripId: trip.id } });

  if (isLoading) return <Skeleton height={280} />;

  return (
    <>
      <View style={styles.map}>
        <JourneyMap
          lines={[]}
          gaps={[]}
          flags={[]}
          photos={[]}
          pins={all.map(({ place }) => ({ id: place.id, lat: place.lat, lng: place.lng, label: place.name }))}
          head={position}
          focus={`${trip.id}:${position ? 'here' : 'none'}`}
          inset={0}
        />
      </View>
      {position ? null : (
        <Card>
          <Text variant="headline">Where are you?</Text>
          <Text variant="callout" tone="muted">
            Start your day on the Journey tab so Doka can find places around you.
          </Text>
          <Button title="Open journey" variant="secondary" size="sm" onPress={openJourney} />
        </Card>
      )}
      <Card>
        <Text variant="headline">{trip.name}</Text>
        {all.map((candidate, index) => (
          <CandidateRow
            key={candidate.place.id}
            candidate={candidate}
            number={index + 1}
            isBusy={busy === candidate.place.id}
            onCheckIn={() => run(candidate)}
          />
        ))}
      </Card>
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
  map: {
    height: 260,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
});
