import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { Text } from '../text';
import { radius, space, useTheme } from '../theme';
import type { MapPoint } from './types';
import { useDrawn } from './use-drawn';

const dot = 30;
const chip = 22;
const gap = 4;
const height = dot + gap + chip;

export function StopMarker({ point, mark }: { point: MapPoint; mark: string }) {
  const { colors } = useTheme();
  const isDrawn = useDrawn();
  return (
    <Marker
      identifier={point.id}
      coordinate={{ latitude: point.lat, longitude: point.lng }}
      anchor={{ x: 0.5, y: dot / 2 / height }}
      centerOffset={{ x: 0, y: height / 2 - dot / 2 }}
      accessibilityLabel={point.label}
      tracksViewChanges={!isDrawn}
    >
      <View style={styles.stack}>
        <View
          style={[
            styles.dot,
            { backgroundColor: point.mark ? colors.text : colors.primary, borderColor: colors.surface },
          ]}
        >
          <Text variant="caption" style={[styles.bold, { color: colors.onPrimary }]}>
            {mark}
          </Text>
        </View>
        <View style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text variant="caption" numberOfLines={1} style={styles.bold}>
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
    maxWidth: 140,
    paddingHorizontal: space.sm,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  bold: {
    fontWeight: '700',
  },
});
