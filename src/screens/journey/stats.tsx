import { StyleSheet, View } from 'react-native';

import { formatDistance, formatDuration } from '@/lib/units';
import { Text, space } from '@/ui';

type Props = {
  distance: number;
  seconds: number;
  legs: number;
  checkIns: number;
};

export function Stats({ distance, seconds, legs, checkIns }: Props) {
  const items = [
    { label: 'Distance', value: formatDistance(distance) },
    { label: 'Time', value: formatDuration(seconds) },
    { label: legs === 1 ? 'Leg' : 'Legs', value: String(legs) },
    { label: checkIns === 1 ? 'Check-in' : 'Check-ins', value: String(checkIns) },
  ];
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View
          key={item.label}
          style={styles.item}
          accessible
          accessibilityLabel={`${item.label} ${item.value}`}
        >
          <Text variant="headline" numberOfLines={1} style={styles.value}>
            {item.value}
          </Text>
          <Text variant="caption" tone="muted">
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  item: {
    flex: 1,
  },
  value: {
    fontVariant: ['tabular-nums'],
  },
});
