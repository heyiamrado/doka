import { Camera, Map } from '@maplibre/maplibre-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '../icon';
import { useTheme } from '../theme';
import { lngLat, mapStyle } from './base';
import { PlacePin, pinHeight, pinSize } from './place-pin';
import type { LatLng } from './types';

type Props = {
  start: LatLng;
  onMove: (point: LatLng) => void;
  glyph?: ReactNode;
};

const size = pinSize(true);
const height = pinHeight(true);

export function SpotMap({ start, onMove, glyph }: Props) {
  const { scheme } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={mapStyle(scheme)}
        logo={false}
        compass={false}
        onRegionDidChange={({ nativeEvent }) =>
          onMove({ lng: nativeEvent.center[0], lat: nativeEvent.center[1] })
        }
      >
        <Camera initialViewState={{ center: lngLat(start), zoom: 14 }} />
      </Map>
      <View pointerEvents="none" style={styles.center}>
        <PlacePin
          glyph={glyph ?? <Icon name={{ ios: 'house.fill', android: 'home' }} size={20} color="#ffffff" />}
          isFeatured
        />
        <View style={styles.spot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
