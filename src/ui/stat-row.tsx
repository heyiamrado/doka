import { StyleSheet, View } from 'react-native';

import { Text } from './text';
import { space } from './theme';

export type Stat = { label: string; value: string };

export function StatRow({ items }: { items: Stat[] }) {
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
