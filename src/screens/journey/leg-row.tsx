import { format } from 'date-fns';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Leg } from '@/features/journey';
import { formatDistance } from '@/lib/units';
import { Icon, Text, radius, space, useTheme } from '@/ui';

type Props = {
  leg: Leg;
  color: string;
  from: string;
  to: string;
  photos: number;
  onPress: () => void;
};

export function LegRow({ leg, color, from, to, photos, onPress }: Props) {
  const { colors } = useTheme();
  const time = `${format(leg.startedAt, 'HH:mm')}–${format(leg.endedAt, 'HH:mm')}`;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={`Leg ${leg.index + 1}, ${from} to ${to}, ${formatDistance(leg.distance)}, ${time}`}
    >
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={1}>
          {from} → {to}
        </Text>
        <Text variant="caption" tone="muted">
          {[
            formatDistance(leg.distance),
            time,
            photos > 0 ? `${photos} ${photos === 1 ? 'photo' : 'photos'}` : '',
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>
      <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} size={16} color={colors.textMuted} />
    </Pressable>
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
