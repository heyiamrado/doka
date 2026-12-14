import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMembers, useTrip } from '@/features/planning';
import { formatRange } from '@/lib/dates';
import { AvatarStack, Pill, Skeleton, Text, space } from '@/ui';

export const statusLabel = {
  planning: 'Planning',
  active: 'In progress',
  completed: 'Completed',
  archived: 'Archived',
} as const;

export function TripHeader({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId).data;
  const members = useMembers(tripId).data ?? [];
  if (!trip) return <Skeleton height={44} />;
  return (
    <View style={styles.header}>
      <View style={styles.text}>
        <Text variant="callout" tone="muted" numberOfLines={1}>
          {trip.destination}
        </Text>
        <View style={styles.meta}>
          <Text variant="caption" tone="muted">
            {formatRange(trip.startDate, trip.endDate)}
          </Text>
          <Pill label={statusLabel[trip.status]} tone={trip.status === 'active' ? 'primary' : 'neutral'} />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${members.length} members, open trip settings`}
        hitSlop={8}
        onPress={() => router.push(`/trip/${tripId}/settings`)}
      >
        <AvatarStack people={members} size={30} max={3} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
});
