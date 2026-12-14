import { Camera, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import { useEffect, useEffectEvent, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { space, useTheme } from '../theme';
import { Line, boundsOf, lngLat, mapStyle } from './base';
import { Here } from './here';
import { MapButton } from './map-button';
import { numbered } from './numbered';
import { StopMarker } from './stop-marker';
import type { RouteMapProps } from './types';

export type { MapPoint, RouteMapProps } from './types';

const padding = { top: 64, right: 48, bottom: 72, left: 48 };

export function RouteMap({ points, here, path, onSelect }: RouteMapProps) {
  const { colors, scheme } = useTheme();
  const camera = useRef<CameraRef>(null);
  const numbers = numbered(points);
  const bounds = boundsOf(points);
  const first = points[0];
  const key = points.map((point) => point.id).join();

  const fit = useEffectEvent(() => {
    if (bounds) camera.current?.fitBounds(bounds, { padding, duration: 400 });
  });

  useEffect(() => {
    fit();
  }, [key]);

  const showHere = () => here && camera.current?.easeTo({ center: lngLat(here), duration: 350 });

  return (
    <View style={StyleSheet.absoluteFill}>
      <Map style={StyleSheet.absoluteFill} mapStyle={mapStyle(scheme)} logo={false} compass={false}>
        <Camera
          ref={camera}
          initialViewState={
            bounds ? { bounds, padding } : { center: first ? lngLat(first) : [104.9282, 11.5564], zoom: 14 }
          }
        />
        {path ? (
          <>
            <Line id="road-edge" points={path} color={colors.surface} width={8} />
            <Line id="road" points={path} color={colors.primary} width={5} />
          </>
        ) : (
          <Line id="route" points={points} color={colors.primary} width={3} dash={[2, 2]} />
        )}
        {points.map((point) => (
          <StopMarker
            key={`${point.id}-${point.visit ?? 'open'}`}
            point={point}
            mark={point.mark ?? String(numbers.get(point.id))}
            onPress={() => onSelect?.(point.id)}
          />
        ))}
        {here ? (
          <Marker id="here" lngLat={lngLat(here)} anchor="center">
            <Here />
          </Marker>
        ) : null}
      </Map>
      {here ? (
        <View style={styles.locate}>
          <MapButton
            icon={{ ios: 'location.fill', android: 'my_location' }}
            label="Show my location"
            onPress={showHere}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  locate: {
    position: 'absolute',
    right: space.md,
    bottom: space.md,
  },
});

export { JourneyMap } from './journey-map';
export type { JourneyLine, JourneyMapProps, LatLng } from './types';
