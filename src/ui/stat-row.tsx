import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './icon';
import { Text } from './text';
import { radius, space, useTheme } from './theme';

export type Stat = { label: string; value: string; icon?: IconName };

export function StatRow({ items }: { items: Stat[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View
          key={item.label}
          style={styles.item}
          accessible
          accessibilityLabel={`${item.label} ${item.value}`}
        >
          {item.icon ? (
            <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
              <Icon name={item.icon} size={16} color={colors.primary} />
            </View>
          ) : null}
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
  badge: {
    width: 32,
    height: 32,
    marginBottom: space.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontVariant: ['tabular-nums'],
  },
});
