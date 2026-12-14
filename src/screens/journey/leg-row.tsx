import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';

import type { Leg } from '@/features/journey';
import { formatDistance } from '@/lib/units';
import { Text, radius, space } from '@/ui';

type Props = {
  leg: Leg;
  color: string;
  from: string;
  to: string;
};

export function LegRow({ leg, color, from, to }: Props) {
  const time = `${format(leg.startedAt, 'HH:mm')}–${format(leg.endedAt, 'HH:mm')}`;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Leg ${leg.index + 1}, ${from} to ${to}, ${formatDistance(leg.distance)}, ${time}`}
    >
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={1}>
          {from} → {to}
        </Text>
        <Text variant="caption" tone="muted">
          {formatDistance(leg.distance)} · {time}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  swatch: {
    width: 6,
    alignSelf: 'stretch',
    borderRadius: radius.pill,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
