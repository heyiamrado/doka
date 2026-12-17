import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '../text';
import { space, useTheme } from '../theme';
import type { LatLng } from './types';

type Props = {
  start: LatLng;
  onMove: (point: LatLng) => void;
  glyph?: ReactNode;
};

export function SpotMap({ start }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[StyleSheet.absoluteFill, styles.box, { backgroundColor: colors.fill }]}>
      <Text variant="callout" tone="muted" style={styles.text}>
        Drag the map on your phone to pick a spot. ({start.lat.toFixed(3)}, {start.lng.toFixed(3)})
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  text: {
    textAlign: 'center',
  },
});
