import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';

import { totalPoints } from '@/features/gamification';
import type { CheckIn } from '@/features/journey';
import type { Place } from '@/features/planning';
import { lineLabel } from '@/screens/check-in/lines';
import { PlaceTile } from '@/screens/stop/place-tile';
import { Card, Text, space } from '@/ui';

export function Timeline({ checkIns, places }: { checkIns: CheckIn[]; places: Map<string, Place> }) {
  const days = new Map<string, CheckIn[]>();
  for (const checkIn of [...checkIns].reverse()) {
    const day = format(checkIn.at, 'EEEE, MMM d');
    days.set(day, [...(days.get(day) ?? []), checkIn]);
  }
  return (
    <Card>
      <Text variant="headline">Your check-ins</Text>
      {[...days].map(([day, items]) => (
        <View key={day} style={styles.day}>
          <Text variant="caption" tone="muted">
            {day}
          </Text>
          {items.map((checkIn) => {
            const place = places.get(checkIn.placeId);
            return (
              <View key={checkIn.id} style={styles.row}>
                <PlaceTile category={place?.category ?? 'other'} size={40} />
                <View style={styles.grow}>
                  <Text variant="headline" numberOfLines={1}>
                    {place?.name ?? 'A place'}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {format(checkIn.at, 'HH:mm')} ·{' '}
                    {checkIn.points
                      .map((line) => `${lineLabel(line.key, place)} +${line.points}`)
                      .join(' · ')}
                  </Text>
                </View>
                <Text variant="headline" tone="primary">
                  +{totalPoints(checkIn.points)}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  day: {
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
});
