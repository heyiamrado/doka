import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Text } from '../text';
import { space, useTheme } from '../theme';
import { numbered } from './numbered';
import type { RouteMapProps } from './types';

export type { MapPoint, RouteMapProps } from './types';

const padding = { top: 64, right: 48, bottom: 64, left: 48 };

export function RouteMap({ points, onSelect }: RouteMapProps) {
  const { colors, scheme } = useTheme();
  const map = useRef<MapView>(null);
  const numbers = numbered(points);
  const coordinates = points.map((point) => ({ latitude: point.lat, longitude: point.lng }));
  const fit = () => map.current?.fitToCoordinates(coordinates, { edgePadding: padding, animated: true });

  useEffect(() => {
    map.current?.fitToCoordinates(
      points.map((point) => ({ latitude: point.lat, longitude: point.lng })),
      { edgePadding: padding, animated: true },
    );
  }, [points]);

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      userInterfaceStyle={scheme}
      showsPointsOfInterests={false}
      toolbarEnabled={false}
      onMapReady={fit}
    >
      <Polyline
        coordinates={coordinates}
        strokeColor={colors.primary}
        strokeWidth={3}
        lineDashPattern={[8, 8]}
      />
      {points.map((point) => (
        <Marker
          key={point.id}
          coordinate={{ latitude: point.lat, longitude: point.lng }}
          title={point.label}
          onCalloutPress={() => onSelect?.(point.id)}
          tracksViewChanges={false}
        >
          <View
            style={[
              styles.pin,
              { backgroundColor: point.mark ? colors.text : colors.primary, borderColor: colors.surface },
            ]}
          >
            <Text variant="caption" style={[styles.number, { color: colors.onPrimary }]}>
              {point.mark ?? numbers.get(point.id)}
            </Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  pin: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: space.xs,
    borderRadius: 15,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontWeight: '800',
  },
});

export { JourneyMap } from './journey-map';
export type { JourneyLine, JourneyMapProps, LatLng } from './types';
