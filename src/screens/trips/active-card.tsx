import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMembers, type Trip } from '@/features/planning';
import { dayCount, dayOfTrip, formatRange } from '@/lib/dates';
import { AvatarStack, Button, Doka, Glass, Text, glass, radius, shadow, space, useTheme } from '@/ui';

export function ActiveCard({ trip }: { trip: Trip }) {
  const { scheme } = useTheme();
  const tone = glass[scheme];
  const ink = { color: tone.ink };
  const members = useMembers(trip.id).data ?? [];
  const total = dayCount(trip.startDate, trip.endDate);
  const day = Math.min(Math.max(dayOfTrip(trip.startDate), 1), total);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.name}, day ${day} of ${total}`}
      onPress={() => router.push(`/trip/${trip.id}/plan`)}
      style={[styles.card, { borderColor: tone.edge, boxShadow: shadow.raised }]}
    >
      <Glass />
      <View style={styles.top}>
        <View style={styles.heading}>
          <Text variant="caption" style={[styles.kicker, ink]}>
            TRIP IN PROGRESS
          </Text>
          <Text variant="title" numberOfLines={2} style={ink}>
            {trip.name}
          </Text>
          <Text variant="callout" numberOfLines={1} style={[styles.soft, ink]}>
            {trip.destination}
          </Text>
          <Text variant="caption" style={[styles.soft, ink]}>
            {formatRange(trip.startDate, trip.endDate)}
          </Text>
        </View>
        <Doka pose="run" hasPack size={92} />
      </View>
      <View style={styles.progress}>
        <View style={styles.progressLabel}>
          <Text variant="headline" style={ink}>
            Day {day} of {total}
          </Text>
          {members.length > 0 ? <AvatarStack people={members} size={26} /> : null}
        </View>
        <View style={[styles.track, { backgroundColor: tone.track }]}>
          <View style={[styles.fill, { width: `${(day / total) * 100}%`, backgroundColor: tone.ink }]} />
        </View>
      </View>
      <View style={styles.actions}>
        <Button
          title="Check in"
          variant="secondary"
          style={styles.action}
          onPress={() => router.push(`/trip/${trip.id}/check-in`)}
        />
        <Button
          title="+ Expense"
          variant="secondary"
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
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: 'hidden',
    gap: space.lg,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  heading: {
    flex: 1,
    gap: space.xs,
  },
  kicker: {
    letterSpacing: 1,
    opacity: 0.8,
  },
  soft: {
    opacity: 0.85,
  },
  progress: {
    gap: space.sm,
  },
  progressLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  action: {
    flex: 1,
  },
});
