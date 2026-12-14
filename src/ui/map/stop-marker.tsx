import { Marker } from '@maplibre/maplibre-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '../text';
import { radius, space, useTheme } from '../theme';
import { lngLat } from './base';
import type { MapPoint } from './types';

const dot = 30;
const chip = 28;
const gap = 4;
const pad = 6;
const center = pad + dot / 2;

type Props = { point: MapPoint; mark: string; onPress?: () => void };

export function StopMarker({ point, mark, onPress }: Props) {
  const { colors } = useTheme();
  const isArrived = point.visit === 'arrived';
  const isSkipped = point.visit === 'skipped';
  const fill = point.mark
    ? colors.text
    : isArrived
      ? colors.success
      : isSkipped
        ? colors.textMuted
        : colors.primary;
  const note = isArrived ? ', arrived' : isSkipped ? ', skipped' : '';
  return (
    <Marker id={point.id} lngLat={lngLat(point)} anchor="top" offset={[0, -center]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${point.label}${note}`}
        onPress={onPress}
        style={styles.stack}
      >
        <View style={[styles.dot, { backgroundColor: fill, borderColor: colors.surface }]}>
          <Text variant="caption" style={[styles.bold, { color: colors.onPrimary }]}>
            {isArrived ? '✓' : mark}
          </Text>
        </View>
        <View style={[styles.chip, { backgroundColor: colors.surface, borderColor: fill }]}>
          <Text
            variant="callout"
            numberOfLines={1}
            style={[
              styles.name,
              { color: isSkipped ? colors.textMuted : colors.text },
              isSkipped && styles.struck,
            ]}
          >
            {point.label}
          </Text>
        </View>
      </Pressable>
    </Marker>
  );
}

const styles = StyleSheet.create({
  stack: {
    padding: pad,
    alignItems: 'center',
    gap,
  },
  dot: {
    minWidth: dot,
    height: dot,
    paddingHorizontal: space.xs,
    borderRadius: dot / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    height: chip,
    maxWidth: 170,
    paddingHorizontal: space.md - 4,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    justifyContent: 'center',
    boxShadow: '0 1px 4px rgba(15, 23, 42, 0.25)',
  },
  name: {
    fontWeight: '700',
  },
  struck: {
    textDecorationLine: 'line-through',
  },
  bold: {
    fontWeight: '700',
  },
});
