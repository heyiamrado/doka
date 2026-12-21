import { Camera, GeoJSONSource, Layer, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import { circle } from '@turf/circle';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Text } from '../text';
import { radius, space, useTheme } from '../theme';
import { lngLat, mapStyle } from './base';
import { labelled } from './labels';
import { PinShadow, PlacePin, pinHeight, pinSize } from './place-pin';
import type { LatLng } from './types';

export type PickSpot = LatLng & { id: string; mark: string; label: string };

type Props = {
  start: LatLng;
  spots: PickSpot[];
  selected?: string;
  focus?: LatLng & { zoom?: number };
  ring?: LatLng & { radius: number };
  glyph: ReactNode;
  tint?: string;
  onMove: (point: LatLng) => void;
  onSelect: (id?: string) => void;
};

const size = pinSize(true);
const height = pinHeight(true);
const raise = 14;
const dot = 26;

export function PickMap({ start, spots, selected, focus, ring, glyph, tint, onMove, onSelect }: Props) {
  const { scheme, colors } = useTheme();
  const camera = useRef<CameraRef>(null);
  const lift = useSharedValue(0);
  const [zoom, setZoom] = useState(16);
  const named = labelled(spots, zoom);
  const chosen = spots.find((spot) => spot.id === selected);
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: -raise * lift.get() }] }));
  const shadow = useAnimatedStyle(() => ({
    opacity: 1 - lift.get() * 0.5,
    transform: [{ scale: 1 - lift.get() * 0.35 }],
  }));

  useEffect(() => {
    if (focus) camera.current?.easeTo({ center: lngLat(focus), zoom: focus.zoom ?? 17, duration: 600 });
  }, [focus]);

  useEffect(() => {
    if (chosen) camera.current?.easeTo({ center: lngLat(chosen), duration: 450 });
  }, [chosen]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={mapStyle(scheme)}
        logo={false}
        compass={false}
        onRegionWillChange={({ nativeEvent }) => {
          if (!nativeEvent.userInteraction) return;
          lift.set(withTiming(1, { duration: 140 }));
          onSelect(undefined);
        }}
        onRegionDidChange={({ nativeEvent }) => {
          setZoom(nativeEvent.zoom);
          if (!nativeEvent.userInteraction) return;
          lift.set(withSpring(0, { damping: 9, stiffness: 260 }));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onMove({ lng: nativeEvent.center[0], lat: nativeEvent.center[1] });
        }}
      >
        <Camera ref={camera} initialViewState={{ center: lngLat(start), zoom: 16 }} />
        {ring ? (
          <GeoJSONSource id="pick-ring" data={circle(lngLat(ring), ring.radius / 1000, { steps: 64 })}>
            <Layer
              id="pick-ring-fill"
              type="fill"
              paint={{ 'fill-color': colors.primary, 'fill-opacity': 0.08 }}
            />
            <Layer
              id="pick-ring-line"
              type="line"
              paint={{ 'line-color': colors.primary, 'line-width': 1.5, 'line-dasharray': [2, 2] }}
            />
          </GeoJSONSource>
        ) : null}
        {spots.map((spot) =>
          spot.id === selected ? (
            <Marker key={spot.id} id={spot.id} lngLat={lngLat(spot)} anchor="bottom">
              <View style={styles.picked}>
                <View style={[styles.name, styles.strong, { backgroundColor: colors.text }]}>
                  <Text variant="caption" numberOfLines={1} style={[styles.bold, { color: colors.bg }]}>
                    {spot.label}
                  </Text>
                </View>
                <PlacePin glyph={glyph} tint={tint} isFeatured />
              </View>
            </Marker>
          ) : (
            <Marker key={spot.id} id={spot.id} lngLat={lngLat(spot)} anchor="left" offset={[-dot / 2, 0]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${spot.mark}. ${spot.label}. Shows it on the map`}
                hitSlop={8}
                onPress={() => onSelect(spot.id)}
                style={styles.spot}
              >
                <View style={[styles.dot, { backgroundColor: colors.primary, borderColor: colors.surface }]}>
                  <Text variant="caption" style={[styles.bold, { color: colors.onPrimary }]}>
                    {spot.mark}
                  </Text>
                </View>
                {named.has(spot.id) ? (
                  <View
                    style={[styles.name, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  >
                    <Text variant="caption" numberOfLines={1} style={styles.bold}>
                      {spot.label}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </Marker>
          ),
        )}
      </Map>
      {chosen ? null : (
        <View pointerEvents="none" style={styles.center}>
          <Animated.View style={[styles.shadow, shadow]}>
            <PinShadow isFeatured />
          </Animated.View>
          <Animated.View style={pin}>
            <PlacePin glyph={glyph} tint={tint} isFeatured hasShadow={false} />
          </Animated.View>
        </View>
      )}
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
    height,
    alignItems: 'center',
  },
  shadow: {
    position: 'absolute',
    bottom: -4,
  },
  dot: {
    width: dot,
    height: dot,
    borderRadius: dot / 2,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.3)',
  },
  bold: {
    fontWeight: '700',
  },
  spot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    maxWidth: 150,
    marginLeft: -4,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    boxShadow: '0 1px 4px rgba(15, 23, 42, 0.2)',
  },
  strong: {
    marginLeft: 0,
    marginBottom: space.xs,
    maxWidth: 200,
  },
  picked: {
    alignItems: 'center',
  },
});
