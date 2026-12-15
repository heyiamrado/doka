import { StyleSheet, View } from 'react-native';

import type { Leg } from '@/features/routing';
import { formatDistance, formatDuration } from '@/lib/units';
import { Icon, Text, space, useTheme } from '@/ui';

export function LegLine({ leg }: { leg: Leg }) {
  const { colors } = useTheme();
  const text = `${formatDuration(leg.seconds)} · ${formatDistance(leg.meters)}`;
  return (
    <View style={styles.row} accessible accessibilityLabel={`About ${text} by road to the next stop`}>
      <Icon name={{ ios: 'car.fill', android: 'directions_car' }} size={13} color={colors.textMuted} />
      <Text variant="caption" tone="muted">
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.sm,
  },
});
