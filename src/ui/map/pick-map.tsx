import { Camera, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Text } from '../text';
import { useTheme } from '../theme';
import { lngLat, mapStyle } from './base';
import { PinShadow, PlacePin, pinHeight, pinSize } from './place-pin';
import type { LatLng } from './types';

export type PickSpot = LatLng & { id: string; mark: string; label: string };

type Props = {
  start: LatLng;
  spots: PickSpot[];
  selected?: string;
  glyph: ReactNode;
  onMove: (point: LatLng) => void;
  onSelect: (id?: string) => void;
};

const size = pinSize(true);
const height = pinHeight(true);
const raise = 14;
const dot = 26;

export function PickMap({ start, spots, selected, glyph, onMove, onSelect }: Props) {
  const { scheme, colors } = useTheme();
  const camera = useRef<CameraRef>(null);
  const lift = useSharedValue(0);
  const chosen = spots.find((spot) => spot.id === selected);
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: -raise * lift.get() }] }));
  const shadow = useAnimatedStyle(() => ({
    opacity: 1 - lift.get() * 0.5,
    transform: [{ scale: 1 - lift.get() * 0.35 }],
  }));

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
          if (!nativeEvent.userInteraction) return;
          lift.set(withSpring(0, { damping: 9, stiffness: 260 }));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onMove({ lng: nativeEvent.center[0], lat: nativeEvent.center[1] });
        }}
      >
        <Camera ref={camera} initialViewState={{ center: lngLat(start), zoom: 16 }} />
        {spots.map((spot) =>
          spot.id === selected ? (
            <Marker key={spot.id} id={spot.id} lngLat={lngLat(spot)} anchor="bottom">
              <PlacePin glyph={glyph} isFeatured />
            </Marker>
          ) : (
            <Marker key={spot.id} id={spot.id} lngLat={lngLat(spot)} anchor="center">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${spot.mark}. ${spot.label}`}
                hitSlop={10}
                onPress={() => onSelect(spot.id)}
                style={[styles.dot, { backgroundColor: colors.primary, borderColor: colors.surface }]}
              >
                <Text variant="caption" style={[styles.mark, { color: colors.onPrimary }]}>
                  {spot.mark}
                </Text>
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
            <PlacePin glyph={glyph} isFeatured hasShadow={false} />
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
  mark: {
    fontWeight: '700',
  },
});
