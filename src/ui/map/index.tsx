import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { space, useTheme } from '../theme';
import { Here } from './here';
import { MapButton } from './map-button';
import { numbered } from './numbered';
import { StopMarker } from './stop-marker';
import type { RouteMapProps } from './types';

export type { MapPoint, RouteMapProps } from './types';

const padding = { top: 64, right: 48, bottom: 64, left: 48 };

export function RouteMap({ points, here, path, onSelect }: RouteMapProps) {
  const { colors, scheme } = useTheme();
  const map = useRef<MapView>(null);
  const numbers = numbered(points);
  const coordinates = points.map((point) => ({ latitude: point.lat, longitude: point.lng }));
  const road = path?.map((point) => ({ latitude: point.lat, longitude: point.lng })) ?? [];
  const fit = () => map.current?.fitToCoordinates(coordinates, { edgePadding: padding, animated: true });

  useEffect(() => {
    map.current?.fitToCoordinates(
      points.map((point) => ({ latitude: point.lat, longitude: point.lng })),
      { edgePadding: padding, animated: true },
    );
  }, [points]);

  const showHere = () =>
    here &&
    map.current?.animateCamera({ center: { latitude: here.lat, longitude: here.lng } }, { duration: 350 });

  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        userInterfaceStyle={scheme}
        showsPointsOfInterests={false}
        toolbarEnabled={false}
        onMapReady={fit}
        onMarkerPress={({ nativeEvent }) => {
          if (points.some((point) => point.id === nativeEvent.id)) onSelect?.(nativeEvent.id);
        }}
      >
        {path ? (
          <>
            <Polyline
              coordinates={road}
              strokeColor={colors.surface}
              strokeWidth={8}
              lineCap="round"
              lineJoin="round"
            />
            <Polyline
              coordinates={road}
              strokeColor={colors.primary}
              strokeWidth={5}
              lineCap="round"
              lineJoin="round"
            />
          </>
        ) : (
          <Polyline
            coordinates={coordinates}
            strokeColor={colors.primary}
            strokeWidth={3}
            lineDashPattern={[8, 8]}
          />
        )}
        {points.map((point) => (
          <StopMarker
            key={`${point.id}-${point.visit ?? 'open'}`}
            point={point}
            mark={point.mark ?? String(numbers.get(point.id))}
          />
        ))}
        {here ? (
          <Marker
            coordinate={{ latitude: here.lat, longitude: here.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={3}
            title="You are here"
          >
            <Here />
          </Marker>
        ) : null}
      </MapView>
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
