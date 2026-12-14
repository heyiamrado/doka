import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { totalPoints, useTripPoints } from '@/features/gamification';
import type { CheckIn } from '@/features/journey';
import type { Place } from '@/features/planning';
import { categories } from '@/screens/stop/category';
import { Button, Card, Doka, PointsBurst, Screen, Text, space } from '@/ui';

const labels = {
  base: (place: Place) => `${categories[place.category].label} visit`,
  first_visit: () => 'First visit',
  planned_stop: () => 'Planned stop',
  on_time: () => 'On time',
};

export function Success({ checkIn, place }: { checkIn: CheckIn; place: Place }) {
  const tripTotal = useTripPoints(checkIn.tripId);
  const total = totalPoints(checkIn.points);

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
              {labels[line.key](place)}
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
