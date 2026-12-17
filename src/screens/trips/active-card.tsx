import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMembers, type Trip } from '@/features/planning';
import { dayCount, dayOfTrip, formatRange } from '@/lib/dates';
import { AvatarStack, Button, ProgressBar, Text, radius, space, useTheme } from '@/ui';

export function ActiveCard({ trip }: { trip: Trip }) {
  const { colors } = useTheme();
  const members = useMembers(trip.id).data ?? [];
  const total = dayCount(trip.startDate, trip.endDate);
  const day = Math.min(Math.max(dayOfTrip(trip.startDate), 1), total);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.name}, day ${day} of ${total}`}
      onPress={() => router.push(`/trip/${trip.id}/plan`)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.row}>
        <Text variant="caption" style={{ color: colors.primary }}>
          Day {day} of {total}
        </Text>
        {members.length > 0 ? <AvatarStack people={members} size={24} /> : null}
      </View>
      <View style={styles.heading}>
        <Text variant="title" numberOfLines={2}>
          {trip.name}
        </Text>
        <Text variant="callout" tone="muted" numberOfLines={1}>
          {trip.destination} · {formatRange(trip.startDate, trip.endDate)}
        </Text>
      </View>
      <ProgressBar ratio={day / total} steady label={`Day ${day} of ${total}`} />
      <View style={styles.row}>
        <Button
          title="Check in"
          style={styles.action}
          onPress={() => router.push(`/trip/${trip.id}/check-in`)}
        />
        <Button
          title="Expense"
          variant="secondary"
          icon={{ ios: 'plus', android: 'add' }}
          style={styles.action}
          onPress={() => router.push(`/trip/${trip.id}/expense/new`)}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: space.lg,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    gap: space.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  heading: {
    gap: space.xs,
  },
  action: {
    flex: 1,
  },
});
