import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMembers, type Trip } from '@/features/planning';
import { dayCount, dayOfTrip, formatRange } from '@/lib/dates';
import { AvatarStack, Button, Icon, Text, radius, space, useTheme } from '@/ui';

import { codeOf } from './stamp';
import { Dashes, Tear } from './ticket';

function Port({ code, name, end }: { code: string; name: string; end?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.port, end && styles.end]}>
      <Text style={[styles.code, { color: colors.onPrimary }]}>{code}</Text>
      <Text variant="caption" numberOfLines={1} style={[styles.soft, { color: colors.onPrimary }]}>
        {name}
      </Text>
    </View>
  );
}

export function ActiveCard({ trip }: { trip: Trip }) {
  const { colors } = useTheme();
  const members = useMembers(trip.id).data ?? [];
  const total = dayCount(trip.startDate, trip.endDate);
  const day = Math.min(Math.max(dayOfTrip(trip.startDate), 1), total);
  const left = total - day;
  const ink = { color: colors.onPrimary };
  const city = trip.destination.split(',')[0] ?? trip.destination;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.name}, day ${day} of ${total}`}
      onPress={() => router.push(`/trip/${trip.id}/plan`)}
      style={({ pressed }) => [styles.card, { borderColor: colors.border, opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={[styles.pass, { backgroundColor: colors.primary }]}>
        <View style={styles.between}>
          <Text variant="caption" style={[styles.kicker, ink]}>
            NOW TRAVELLING
          </Text>
          <Text variant="caption" style={[styles.kicker, ink]}>
            DAY {day} / {total}
          </Text>
        </View>
        <View style={styles.route}>
          {trip.origin ? <Port code={codeOf(trip.origin.name)} name={trip.origin.name} /> : null}
          {trip.origin ? (
            <View style={styles.path}>
              <Dashes color={colors.onPrimary} count={8} />
              <Icon
                name={{ ios: 'arrow.right', android: 'arrow_forward' }}
                size={16}
                color={colors.onPrimary}
              />
            </View>
          ) : null}
          <Port code={codeOf(city)} name={trip.destination} end={!!trip.origin} />
        </View>
      </View>
      <Tear />
      <View style={[styles.stub, { backgroundColor: colors.surface }]}>
        <View style={styles.between}>
          <Text variant="headline" numberOfLines={1} style={styles.grow}>
            {trip.name}
          </Text>
          {members.length > 0 ? <AvatarStack people={members} size={24} /> : null}
        </View>
        <View style={styles.days} accessibilityLabel={`Day ${day} of ${total}`}>
          {Array.from({ length: total }, (_, index) => (
            <View
              key={index}
              style={[styles.day, { backgroundColor: index < day ? colors.primary : colors.fill }]}
            />
          ))}
        </View>
        <View style={styles.between}>
          <Text variant="caption" tone="muted">
            {formatRange(trip.startDate, trip.endDate)}
          </Text>
          <Text variant="caption" tone="muted">
            {left === 0 ? 'Last day' : `${left} ${left === 1 ? 'day' : 'days'} left`}
          </Text>
        </View>
        <View style={styles.actions}>
          <Button
            title="Check in"
            style={styles.grow}
            onPress={() => router.push(`/trip/${trip.id}/check-in`)}
          />
          <Button
            title="Expense"
            variant="secondary"
            icon={{ ios: 'plus', android: 'add' }}
            style={styles.grow}
            onPress={() => router.push(`/trip/${trip.id}/expense/new`)}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  pass: {
    padding: space.lg,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  kicker: {
    letterSpacing: 1.4,
    opacity: 0.75,
  },
  route: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
  },
  port: {
    flexShrink: 1,
    maxWidth: '40%',
  },
  end: {
    alignItems: 'flex-end',
  },
  code: {
    fontSize: 44,
    lineHeight: 50,
    fontWeight: '800',
    letterSpacing: 1,
  },
  soft: {
    opacity: 0.8,
  },
  path: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  stub: {
    padding: space.lg,
    paddingTop: space.xl,
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  days: {
    flexDirection: 'row',
    gap: 4,
  },
  day: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.xs,
  },
});
