import { StyleSheet, View } from 'react-native';

import type { BudgetSummary } from '@/features/money';
import { formatMoney } from '@/domain/money';
import { dayLabel, toIso } from '@/lib/dates';
import { Text, radius, space, useTheme } from '@/ui';

const height = 120;

export function DayBars({ days, currency }: { days: BudgetSummary['days']; currency: string }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...days.flatMap((day) => [day.expected, day.actual]));
  const today = toIso(new Date());

  return (
    <View style={styles.wrap}>
      <View style={styles.legend}>
        <View style={[styles.key, { backgroundColor: colors.primarySoft, borderColor: colors.sky }]} />
        <Text variant="caption" tone="muted">
          Planned
        </Text>
        <View style={[styles.key, { backgroundColor: colors.primary, borderColor: colors.primary }]} />
        <Text variant="caption" tone="muted">
          Spent
        </Text>
      </View>
      <View style={styles.chart}>
        {days.map((day, index) => {
          const isToday = day.date === today;
          return (
            <View
              key={day.dayId}
              accessible
              accessibilityLabel={`Day ${index + 1}, planned ${formatMoney(day.expected, currency)}, spent ${formatMoney(day.actual, currency)}`}
              style={styles.column}
            >
              <View style={styles.track}>
                <View
                  style={[
                    styles.ghost,
                    {
                      height: (day.expected / max) * height,
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.sky,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    {
                      height: (day.actual / max) * height,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
              <Text
                variant="caption"
                tone={isToday ? 'primary' : 'muted'}
                style={isToday ? styles.today : undefined}
              >
                {isToday ? 'Today' : dayLabel(day.date)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.md,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  key: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
    marginLeft: space.sm,
  },
  chart: {
    flexDirection: 'row',
    gap: space.sm,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: space.xs,
  },
  track: {
    height,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  ghost: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
  },
  bar: {
    width: '56%',
    borderRadius: radius.sm,
  },
  today: {
    fontWeight: '700',
  },
});
