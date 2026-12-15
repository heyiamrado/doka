import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { Day } from '@/features/planning';
import { dayLabel, toDate, toIso } from '@/lib/dates';
import { Text, radius, space, useTheme } from '@/ui';

type Props = {
  days: Day[];
  value: string;
  caption: (day: Day) => string;
  onChange: (id: string) => void;
};

export function DayStrip({ days, value, caption, onChange }: Props) {
  const { colors } = useTheme();
  const today = toIso(new Date());
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.strip}
    >
      {days.map((day, index) => {
        const isActive = day.id === value;
        const label = caption(day);
        return (
          <Pressable
            key={day.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Day ${index + 1}${day.date === today ? ', today' : ''}, ${dayLabel(day.date)}, ${label}`}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(day.id);
            }}
            style={[styles.day, isActive ? { backgroundColor: colors.primary } : undefined]}
          >
            <Text variant="caption" tone={isActive ? 'onPrimary' : 'muted'}>
              {format(toDate(day.date), 'EEE')}
            </Text>
            <Text variant="title" tone={isActive ? 'onPrimary' : 'default'} style={styles.date}>
              {format(toDate(day.date), 'd')}
            </Text>
            <View
              style={[
                styles.mark,
                {
                  backgroundColor:
                    day.date === today ? (isActive ? colors.onPrimary : colors.primary) : 'transparent',
                },
              ]}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  strip: {
    paddingHorizontal: space.lg,
    gap: space.xs,
    alignItems: 'flex-start',
  },
  day: {
    width: 48,
    paddingTop: space.sm,
    paddingBottom: space.xs,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    gap: 2,
  },
  date: {
    fontVariant: ['tabular-nums'],
  },
  mark: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
