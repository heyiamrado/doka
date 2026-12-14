import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { Text } from '../text';
import { radius, space, useTheme } from '../theme';
import type { MapPoint } from './types';
import { useDrawn } from './use-drawn';

const dot = 30;
const chip = 28;
const gap = 4;
const pad = 6;
const height = pad + dot + gap + chip + pad;
const center = pad + dot / 2;

export function StopMarker({ point, mark }: { point: MapPoint; mark: string }) {
  const { colors } = useTheme();
  const isDrawn = useDrawn();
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
    <Marker
      identifier={point.id}
      coordinate={{ latitude: point.lat, longitude: point.lng }}
      anchor={{ x: 0.5, y: center / height }}
      centerOffset={{ x: 0, y: height / 2 - center }}
      accessibilityLabel={`${point.label}${note}`}
      tracksViewChanges={!isDrawn}
    >
      <View style={styles.stack}>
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
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  stack: {
    height,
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
