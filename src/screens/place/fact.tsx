import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text, radius, space, useTheme } from '@/ui';

export function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>{icon}</View>
      <View style={styles.text}>
        <Text variant="caption" tone="muted">
          {label}
        </Text>
        <Text variant="body" numberOfLines={1} style={styles.value}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  value: {
    fontWeight: '600',
  },
});
