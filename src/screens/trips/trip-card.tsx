import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMembers, type Trip } from '@/features/planning';
import { formatRange, fromNow } from '@/lib/dates';
import { AvatarStack, Icon, Text, radius, shadow, space, useTheme } from '@/ui';

import { Stamp } from './stamp';

export function TripCard({ trip }: { trip: Trip }) {
  const { colors } = useTheme();
  const members = useMembers(trip.id).data ?? [];
  const when =
    trip.status === 'planning' ? `Starts ${fromNow(trip.startDate)}` : `Ended ${fromNow(trip.endDate)}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.name}, ${trip.destination}, ${formatRange(trip.startDate, trip.endDate)}`}
      onPress={() => router.push(`/trip/${trip.id}/plan`)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, boxShadow: shadow.card, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Stamp id={trip.id} destination={trip.destination} />
      <View style={styles.body}>
        <Text variant="headline" numberOfLines={2}>
          {trip.name}
        </Text>
        <Text variant="callout" tone="muted" numberOfLines={1}>
          {trip.destination}
        </Text>
        <Text variant="caption" tone="muted">
          {formatRange(trip.startDate, trip.endDate)} · {when}
        </Text>
        {members.length > 0 ? <AvatarStack people={members} size={24} /> : null}
      </View>
      <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} size={16} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  body: {
    flex: 1,
    gap: 2,
  },
});
