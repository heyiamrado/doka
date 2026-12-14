import { StyleSheet, View } from 'react-native';
import MapView from 'react-native-maps';

import { Icon } from '../icon';
import { useTheme } from '../theme';
import { PlacePin, pinHeight, pinSize } from './place-pin';
import type { LatLng } from './types';

type Props = {
  start: LatLng;
  onMove: (point: LatLng) => void;
};

const size = pinSize(true);
const height = pinHeight(true);

export function SpotMap({ start, onMove }: Props) {
  const { scheme } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView
        style={StyleSheet.absoluteFill}
        userInterfaceStyle={scheme}
        showsUserLocation
        showsMyLocationButton={false}
        toolbarEnabled={false}
        initialRegion={{
          latitude: start.lat,
          longitude: start.lng,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        onRegionChangeComplete={(region) => onMove({ lat: region.latitude, lng: region.longitude })}
      />
      <View pointerEvents="none" style={styles.center}>
        <PlacePin
          glyph={<Icon name={{ ios: 'house.fill', android: 'home' }} size={20} color="#ffffff" />}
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
