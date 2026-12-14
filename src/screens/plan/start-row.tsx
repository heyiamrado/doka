import { getDistance } from 'geolib';
import { StyleSheet, View } from 'react-native';

import type { Origin, Place } from '@/features/planning';
import { formatDistance } from '@/lib/units';
import { Icon, Text, radius, space, useTheme } from '@/ui';

export function StartRow({ origin, first }: { origin: Origin; first?: Place }) {
  const { colors } = useTheme();
  const away = first ? getDistance(origin, first) : undefined;
  const detail = first && away !== undefined ? `≈ ${formatDistance(away)} to ${first.name}` : undefined;

  return (
    <View
      style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
      accessible
      accessibilityLabel={`Trip starts from ${origin.name}${detail ? `, ${detail}` : ''}`}
    >
      <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
        <Icon name={{ ios: 'house.fill', android: 'home' }} size={18} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text variant="caption" tone="muted">
          Starting from
        </Text>
        <Text variant="headline">{origin.name}</Text>
        {detail ? (
          <Text variant="caption" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
});
