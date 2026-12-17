import { getDistance } from 'geolib';
import { StyleSheet, View } from 'react-native';

import { usePosition } from '@/features/journey';
import { closeness, type Closeness } from '@/features/planning';
import { formatDistance } from '@/lib/units';
import { Text, space, useTheme, type TextTone } from '@/ui';

type Point = { lat: number; lng: number };

const tones: Record<Closeness, TextTone> = { near: 'success', ride: 'warning', far: 'muted' };

const dots = { near: 'success', ride: 'warning', far: 'textMuted' } as const;

const words: Record<Closeness, string> = { near: 'nearby', ride: 'a ride away', far: 'far away' };

export function useDistanceFrom() {
  const position = usePosition();
  return (point?: Point) => (position && point ? getDistance(position, point) : undefined);
}

export function DistanceTag({ metres }: { metres?: number }) {
  const { colors } = useTheme();
  if (metres === undefined) return null;
  const kind = closeness(metres);
  const tone = tones[kind];
  const label = formatDistance(metres);
  return (
    <View style={styles.tag} accessibilityLabel={`${label} from you, ${words[kind]}`}>
      <View style={[styles.dot, { backgroundColor: colors[dots[kind]] }]} />
      <Text variant="caption" tone={tone} style={styles.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
});
