import { Camera, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import { Image } from 'expo-image';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '../icon';
import { Text } from '../text';
import { space, useTheme } from '../theme';
import { Line, boundsOf, lngLat, mapStyle } from './base';
import { Here } from './here';
import { MapButton } from './map-button';
import { PinMarker } from './pin-marker';
import type { JourneyMapProps } from './types';

function PhotoMarker({ photo, onPress }: { photo: JourneyMapProps['photos'][number]; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Marker id={`photo-${photo.id}`} lngLat={lngLat(photo)} anchor="center">
      <Pressable accessibilityRole="button" accessibilityLabel="Open photo" onPress={onPress}>
        <View style={[styles.photo, { borderColor: colors.surface, backgroundColor: colors.fill }]}>
          <Image source={photo.uri} style={styles.thumb} contentFit="cover" />
        </View>
        {photo.count > 1 ? (
          <View style={[styles.count, { backgroundColor: colors.primary, borderColor: colors.surface }]}>
            <Text variant="caption" tone="onPrimary" style={styles.bold}>
              {photo.count}
            </Text>
          </View>
        ) : null}
      </Pressable>
    </Marker>
  );
}

export function JourneyMap({
  lines,
  gaps,
  flags,
  pins,
  photos,
  head,
  focus,
  inset,
  isStatic,
  onPhoto,
  onPin,
  sheetTop,
}: JourneyMapProps) {
  const { colors, scheme } = useTheme();
  const camera = useRef<CameraRef>(null);
  const [panned, setPanned] = useState<string>();
  const isFollowing = panned !== focus;
  const all = [...lines.flatMap((line) => line.segments.flat()), ...pins];
  const bounds = boundsOf(all);
  const padding = { top: 80, right: 48, bottom: inset + 48, left: 48 };
  const start = all[0] ?? head;
  const isMoving = !isStatic;

  const fit = () => {
    if (bounds) camera.current?.fitBounds(bounds, { padding, duration: 400 });
  };

  const refit = useEffectEvent(fit);

  const openPin = (id: string) => {
    const pin = pins.find((item) => item.id === id);
    if (!pin || !onPin) return;
    setPanned(focus);
    camera.current?.easeTo({ center: lngLat(pin), duration: 250 });
    setTimeout(() => onPin(pin.id), 200);
  };

  const onSheet = useAnimatedStyle(() => {
    if (!sheetTop) return {};
    const top = sheetTop.get();
    return {
      top: top - 48 - space.md,
      opacity: interpolate(top, [140, 220], [0, 1], Extrapolation.CLAMP),
    };
  });

  const followMe = () => {
    setPanned(undefined);
    if (head) camera.current?.easeTo({ center: lngLat(head), duration: 350 });
  };

  useEffect(() => {
    refit();
  }, [focus]);

  useEffect(() => {
    if (head && isFollowing) camera.current?.easeTo({ center: lngLat(head), duration: 350 });
  }, [head, isFollowing]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={isStatic ? 'none' : 'auto'}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={mapStyle(scheme)}
        logo={false}
        compass={false}
        attributionPosition={{ bottom: inset + 8, left: 8 }}
        dragPan={isMoving}
        touchZoom={isMoving}
        doubleTapZoom={isMoving}
        doubleTapHoldZoom={isMoving}
        touchRotate={isMoving}
        touchPitch={isMoving}
        onRegionWillChange={({ nativeEvent }) => {
          if (nativeEvent.userInteraction) setPanned(focus);
        }}
      >
        <Camera
          ref={camera}
          initialViewState={
            bounds
              ? { bounds, padding }
              : { center: start ? lngLat(start) : [104.9282, 11.5564], zoom: 14, padding }
          }
        />
        {gaps.map((gap, index) => (
          <Line
            key={`gap-${index}`}
            id={`gap-${index}`}
            points={gap}
            color={colors.textMuted}
            width={3}
            dash={[0.7, 3]}
          />
        ))}
        {lines.flatMap((line) =>
          line.segments.map((segment, index) => (
            <Line
              key={`${line.id}-${index}`}
              id={`${line.id}-${index}`}
              points={segment}
              color={line.color}
              width={5}
            />
          )),
        )}
        {pins.map((pin, index) =>
          pin.glyph ? (
            <PinMarker key={pin.id} pin={pin} onPress={() => openPin(pin.id)} />
          ) : (
            <Marker key={pin.id} id={pin.id} lngLat={lngLat(pin)} anchor="center">
              <View
                accessibilityLabel={pin.label}
                style={[styles.pin, { backgroundColor: colors.surface, borderColor: colors.sky }]}
              >
                <Text variant="caption" tone="primary" style={styles.bold}>
                  {index + 1}
                </Text>
              </View>
            </Marker>
          ),
        )}
        {flags.map((flag) => (
          <Marker key={flag.id} id={`flag-${flag.id}`} lngLat={lngLat(flag)} anchor="center">
            <View
              accessibilityLabel={flag.label}
              style={[styles.flag, { backgroundColor: colors.sun, borderColor: colors.surface }]}
            >
              <Icon name={{ ios: 'flag.fill', android: 'flag' }} size={14} color={colors.text} />
            </View>
          </Marker>
        ))}
        {photos.map((photo) => (
          <PhotoMarker key={photo.id} photo={photo} onPress={() => onPhoto?.(photo.id)} />
        ))}
        {head ? (
          <Marker id="here" lngLat={lngLat(head)} anchor="center">
            <Here />
          </Marker>
        ) : null}
      </Map>
      {head && !isStatic ? (
        <Animated.View
          style={[styles.recenter, sheetTop ? onSheet : { bottom: inset + space.md }]}
          pointerEvents="box-none"
        >
          <MapButton
            icon={
              isFollowing
                ? { ios: 'location.fill', android: 'my_location' }
                : { ios: 'location', android: 'location_searching' }
            }
            label={isFollowing ? 'Following you' : 'Show my location'}
            onPress={followMe}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: {
    fontWeight: '800',
  },
  flag: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  count: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recenter: {
    position: 'absolute',
    right: space.lg,
  },
});
