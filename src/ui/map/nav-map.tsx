import { Camera, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { space, useTheme } from '../theme';
import { Line, lngLat, mapStyle } from './base';
import { Here } from './here';
import { MapButton } from './map-button';
import { LogoMark } from '../logo-mark';
import { PlacePin } from './place-pin';
import type { LatLng, NavMapProps } from './types';

export function NavMap({ here, path, target, inset }: NavMapProps) {
  const { colors, scheme } = useTheme();
  const camera = useRef<CameraRef>(null);
  const [isFree, setFree] = useState(false);
  const padding = { top: 0, right: 0, bottom: inset, left: 0 };
  const follow = useEffectEvent((point: LatLng) =>
    camera.current?.easeTo({ center: lngLat(point), zoom: 16, padding, duration: 600 }),
  );

  useEffect(() => {
    if (here && !isFree) follow(here);
  }, [here, isFree]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={mapStyle(scheme)}
        logo={false}
        compass={false}
        attributionPosition={{ bottom: inset + 8, left: 8 }}
        onRegionWillChange={({ nativeEvent }) => {
          if (nativeEvent.userInteraction) setFree(true);
        }}
      >
        <Camera initialViewState={{ center: lngLat(here ?? target), zoom: 16, padding }} />
        {path ? (
          <>
            <Line id="nav-edge" points={path} color={colors.surface} width={10} />
            <Line id="nav" points={path} color={colors.primary} width={6} />
          </>
        ) : null}
        <Marker id="target" lngLat={lngLat(target)} anchor="bottom">
          <View accessible accessibilityLabel={`Destination: ${target.label}`}>
            <PlacePin glyph={target.glyph ?? <LogoMark size={26} isLight />} tint={target.tint} isFeatured />
          </View>
        </Marker>
        {here ? (
          <Marker id="here" lngLat={lngLat(here)} anchor="center">
            <Here />
          </Marker>
        ) : null}
      </Map>
      {isFree && here ? (
        <View style={[styles.recenter, { bottom: inset + space.md }]}>
          <MapButton
            icon={{ ios: 'location.fill', android: 'my_location' }}
            label="Follow me"
            onPress={() => setFree(false)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  recenter: {
    position: 'absolute',
    right: space.lg,
  },
});
