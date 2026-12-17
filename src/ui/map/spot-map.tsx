import { Camera, Map } from '@maplibre/maplibre-react-native';
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Icon } from '../icon';
import { useTheme } from '../theme';
import { lngLat, mapStyle } from './base';
import { PinShadow, PlacePin, pinHeight, pinSize } from './place-pin';
import type { LatLng } from './types';

type Props = {
  start: LatLng;
  onMove: (point: LatLng) => void;
  glyph?: ReactNode;
};

const size = pinSize(true);
const height = pinHeight(true);
const raise = 14;

export function SpotMap({ start, onMove, glyph }: Props) {
  const { scheme } = useTheme();
  const lift = useSharedValue(0);
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: -raise * lift.get() }] }));
  const shadow = useAnimatedStyle(() => ({
    opacity: 1 - lift.get() * 0.5,
    transform: [{ scale: 1 - lift.get() * 0.35 }],
  }));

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
        }}
        onRegionDidChange={({ nativeEvent }) => {
          if (!nativeEvent.userInteraction) return;
          lift.set(withSpring(0, { damping: 9, stiffness: 260 }));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onMove({ lng: nativeEvent.center[0], lat: nativeEvent.center[1] });
        }}
      >
        <Camera initialViewState={{ center: lngLat(start), zoom: 14 }} />
      </Map>
      <View pointerEvents="none" style={styles.center}>
        <Animated.View style={[styles.shadow, shadow]}>
          <PinShadow isFeatured />
        </Animated.View>
        <Animated.View style={pin}>
          <PlacePin
            glyph={glyph ?? <Icon name={{ ios: 'house.fill', android: 'home' }} size={20} color="#ffffff" />}
            isFeatured
            hasShadow={false}
          />
        </Animated.View>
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
    height,
    alignItems: 'center',
  },
  shadow: {
    position: 'absolute',
    bottom: -4,
  },
});
