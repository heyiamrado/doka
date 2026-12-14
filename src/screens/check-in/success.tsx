import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { totalPoints, useTripPoints } from '@/features/gamification';
import type { CheckIn } from '@/features/journey';
import type { Place } from '@/features/planning';
import { useCelebrate } from '@/screens/badges/use-celebrate';

import { lineLabel } from './lines';
import { PlanCard } from './plan-card';
import { Button, Card, Doka, PointsBurst, Screen, Text, space } from '@/ui';

export function Success({ checkIn, place }: { checkIn: CheckIn; place: Place }) {
  const tripTotal = useTripPoints(checkIn.tripId);
  const total = totalPoints(checkIn.points);
  useCelebrate();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  return (
    <Screen>
      <View style={styles.hero}>
        <Doka pose="cheer" size={150} />
        <Text variant="title" style={styles.center}>
          Checked in at {place.name}
        </Text>
        <PointsBurst points={total} />
      </View>
      <Card>
        {checkIn.points.map((line) => (
          <View key={line.key} style={styles.line}>
            <Text variant="body" style={styles.grow}>
              {lineLabel(line.key, place)}
            </Text>
            <Text variant="headline">+{line.points}</Text>
          </View>
        ))}
        <View style={styles.line}>
          <Text variant="callout" tone="muted" style={styles.grow}>
            Your trip total
          </Text>
          <Text variant="callout" tone="muted">
            {tripTotal} pts
          </Text>
        </View>
      </Card>
      <PlanCard checkIn={checkIn} place={place} />
      <Button title="Done" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
  },
  center: {
    textAlign: 'center',
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grow: {
    flex: 1,
  },
});
