import { format } from 'date-fns';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAddToPlan } from '@/features/gamification';
import type { CheckIn } from '@/features/journey';
import { useStops, type Place } from '@/features/planning';
import { Button, Card, Icon, Text, space, toast, useTheme } from '@/ui';

export function PlanCard({ checkIn, place }: { checkIn: CheckIn; place: Place }) {
  const { colors } = useTheme();
  const stops = useStops(checkIn.tripId);
  const add = useAddToPlan(checkIn.tripId);
  const [isDismissed, setIsDismissed] = useState(false);
  const stop = stops.data?.find((item) => item.id === checkIn.stopId);
  const time = format(checkIn.at, 'HH:mm');

  if (stop) {
    return (
      <Card>
        <View style={styles.row} accessible>
          <Icon
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
            size={22}
            color={colors.success}
          />
          <View style={styles.grow}>
            <Text variant="headline">
              {stop.source === 'check-in' ? "Added to today's plan" : "Marked arrived on today's plan"}
            </Text>
            <Text variant="caption" tone="muted">
              {stop.source === 'check-in'
                ? `${place.name} at ${stop.time ?? time} · from this check-in`
                : stop.time
                  ? `Planned ${stop.time} · now Arrived`
                  : 'Now Arrived'}
            </Text>
          </View>
        </View>
      </Card>
    );
  }
  if (isDismissed || !stops.data) return null;

  return (
    <Card>
      <Text variant="headline">Not on today&apos;s plan</Text>
      <Text variant="callout" tone="muted">
        Add {place.name} to today&apos;s plan at {time}? It will show as arrived and marked as added from a
        check-in.
      </Text>
      <View style={styles.row}>
        <Button
          title="Not now"
          variant="secondary"
          style={styles.grow}
          onPress={() => setIsDismissed(true)}
        />
        <Button
          title="Add to plan"
          style={styles.grow}
          loading={add.isPending}
          onPress={() =>
            add.mutate(checkIn.id, {
              onError: (error) => toast(error.message || "Couldn't add it to the plan.", { isError: true }),
            })
          }
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
});
