import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import type { Day } from '@/features/planning';
import { dayLabel } from '@/lib/dates';
import { Text, radius, space, useTheme } from '@/ui';

type Props = {
  days: Day[];
  value: string;
  caption: (day: Day) => string;
  onChange: (id: string) => void;
};

export function DayStrip({ days, value, caption, onChange }: Props) {
  const { colors } = useTheme();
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
            accessibilityLabel={`Day ${index + 1}, ${dayLabel(day.date)}, ${label}`}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(day.id);
            }}
            style={[styles.day, { backgroundColor: isActive ? colors.primary : colors.surface }]}
          >
            <Text variant="caption" tone={isActive ? 'onPrimary' : 'muted'}>
              Day {index + 1}
            </Text>
            <Text variant="headline" tone={isActive ? 'onPrimary' : 'default'}>
              {dayLabel(day.date)}
            </Text>
            <Text variant="caption" tone={isActive ? 'onPrimary' : 'muted'}>
              {label}
            </Text>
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
    gap: space.sm,
    alignItems: 'flex-start',
  },
  day: {
    minWidth: 76,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    alignItems: 'center',
  },
});
