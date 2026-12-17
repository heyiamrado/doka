import { format } from 'date-fns';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMembers, type Trip } from '@/features/planning';
import { dayOfTrip, formatRange, toDate } from '@/lib/dates';
import { AvatarStack, Text, radius, space, useTheme } from '@/ui';

import { codeOf, colorFor } from './stamp';
import { Tear } from './ticket';

function Countdown({ startDate, color }: { startDate: string; color: string }) {
  const days = Math.max(1 - dayOfTrip(startDate), 0);
  if (days === 0) {
    return (
      <Text variant="headline" style={{ color }}>
        Today
      </Text>
    );
  }
  return (
    <>
      <Text style={[styles.count, { color }]}>{days}</Text>
      <Text variant="caption" tone="muted" style={styles.center}>
        {days === 1 ? 'day to go' : 'days to go'}
      </Text>
    </>
  );
}

function Visited({ endDate, color }: { endDate: string; color: string }) {
  return (
    <View style={[styles.visited, { borderColor: color }]}>
      <Text variant="caption" style={[styles.ink, { color }]}>
        VISITED
      </Text>
      <Text variant="caption" style={[styles.ink, { color }]}>
        {format(toDate(endDate), 'MMM yyyy').toUpperCase()}
      </Text>
    </View>
  );
}

export function TripCard({ trip }: { trip: Trip }) {
  const { colors } = useTheme();
  const members = useMembers(trip.id).data ?? [];
  const accent = colorFor(trip.id);
  const isPast = trip.status === 'completed' || trip.status === 'archived';
  const city = trip.destination.split(',')[0] ?? trip.destination;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.name}, ${trip.destination}, ${formatRange(trip.startDate, trip.endDate)}`}
      onPress={() => router.push(`/trip/${trip.id}/plan`)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.edge, { backgroundColor: accent }]} />
      <View style={styles.main}>
        <Text style={[styles.code, { color: accent }]}>{codeOf(city)}</Text>
        <Text variant="headline" numberOfLines={1}>
          {trip.name}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {trip.destination} · {formatRange(trip.startDate, trip.endDate)}
        </Text>
        {members.length > 0 ? (
          <View style={styles.people}>
            <AvatarStack people={members} size={22} />
          </View>
        ) : null}
      </View>
      <Tear vertical />
      <View style={styles.stub}>
        {isPast ? (
          <Visited endDate={trip.endDate} color={accent} />
        ) : (
          <Countdown startDate={trip.startDate} color={accent} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  edge: {
    width: 4,
  },
  main: {
    flex: 1,
    paddingVertical: space.md,
    paddingLeft: space.md,
    gap: 2,
  },
  code: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: space.xs,
  },
  people: {
    marginTop: space.sm,
  },
  stub: {
    width: 92,
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: space.sm,
  },
  count: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  center: {
    textAlign: 'center',
  },
  visited: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-14deg' }],
    opacity: 0.85,
  },
  ink: {
    fontWeight: '800',
    letterSpacing: 1,
    fontSize: 11,
  },
});
