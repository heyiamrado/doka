import { Camera, Map } from '@maplibre/maplibre-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, useTheme } from '../theme';
import { lngLat, mapStyle } from './base';
import { PlacePin, pinHeight, pinSize } from './place-pin';
import type { LatLng } from './types';

type Props = {
  point: LatLng;
  glyph: ReactNode;
  label: string;
};

const size = pinSize();
const height = pinHeight();

export function PlaceMap({ point, glyph, label }: Props) {
  const { scheme, colors } = useTheme();
  return (
    <View
      style={[styles.frame, { backgroundColor: colors.surface }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      <Map
        key={`${point.lat},${point.lng}`}
        style={StyleSheet.absoluteFill}
        mapStyle={mapStyle(scheme)}
        logo={false}
        compass={false}
        dragPan={false}
        touchZoom={false}
        doubleTapZoom={false}
        touchRotate={false}
        touchPitch={false}
      >
        <Camera initialViewState={{ center: lngLat(point), zoom: 15 }} />
      </Map>
      <View pointerEvents="none" style={styles.center}>
        <PlacePin glyph={glyph} />
        <View style={styles.spot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 180,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  center: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -size / 2,
    marginTop: -height,
    width: size,
    alignItems: 'center',
  },
  spot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: -3,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
});
