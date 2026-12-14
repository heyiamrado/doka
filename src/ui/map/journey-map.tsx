import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Icon } from '../icon';
import { Text } from '../text';
import { space, useTheme } from '../theme';
import { Here } from './here';
import { MapButton } from './map-button';
import { PinMarker } from './pin-marker';
import type { JourneyMapProps, LatLng } from './types';

const toMap = (point: LatLng) => ({ latitude: point.lat, longitude: point.lng });

function PhotoMarker({ photo, onPress }: { photo: JourneyMapProps['photos'][number]; onPress?: () => void }) {
  const { colors } = useTheme();
  const [isLoaded, setIsLoaded] = useState(false);
  return (
    <Marker coordinate={toMap(photo)} tracksViewChanges={!isLoaded} onPress={onPress}>
      <View style={[styles.photo, { borderColor: colors.surface, backgroundColor: colors.fill }]}>
        <Image source={photo.uri} style={styles.thumb} contentFit="cover" onLoad={() => setIsLoaded(true)} />
      </View>
      {photo.count > 1 ? (
        <View style={[styles.count, { backgroundColor: colors.primary, borderColor: colors.surface }]}>
          <Text variant="caption" tone="onPrimary" style={styles.bold}>
            {photo.count}
          </Text>
        </View>
      ) : null}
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
  const map = useRef<MapView>(null);
  const [panned, setPanned] = useState<string>();
  const isFollowing = panned !== focus;
  const all = [...lines.flatMap((line) => line.segments.flat()), ...pins].map(toMap);

  const fit = () =>
    map.current?.fitToCoordinates(all, {
      edgePadding: { top: 80, right: 48, bottom: inset + 48, left: 48 },
      animated: true,
    });

  const refit = useEffectEvent(fit);

  const openPin = (id?: string) => {
    const pin = pins.find((item) => item.id === id && item.glyph);
    if (!pin || !onPin) return;
    setPanned(focus);
    map.current?.animateCamera({ center: toMap(pin) }, { duration: 250 });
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
    if (head) map.current?.animateCamera({ center: toMap(head) }, { duration: 350 });
  };

  useEffect(() => {
    refit();
  }, [focus]);

  useEffect(() => {
    if (head && isFollowing) map.current?.animateCamera({ center: toMap(head) }, { duration: 350 });
  }, [head, isFollowing]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={isStatic ? 'none' : 'auto'}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        userInterfaceStyle={scheme}
        showsPointsOfInterests={false}
        toolbarEnabled={false}
        liteMode={isStatic}
        scrollEnabled={!isStatic}
        zoomEnabled={!isStatic}
        rotateEnabled={!isStatic}
        pitchEnabled={!isStatic}
        mapPadding={{ top: 0, right: 0, bottom: inset, left: 0 }}
        onMapReady={fit}
        onPanDrag={() => setPanned(focus)}
        onMarkerPress={({ nativeEvent }) => openPin(nativeEvent.id)}
      >
        {pins.map((pin, index) =>
          pin.glyph ? (
            <PinMarker key={pin.id} pin={pin} />
          ) : (
            <Marker key={pin.id} coordinate={toMap(pin)} title={pin.label} tracksViewChanges={false}>
              <View style={[styles.pin, { backgroundColor: colors.surface, borderColor: colors.sky }]}>
                <Text variant="caption" tone="primary" style={styles.bold}>
                  {index + 1}
                </Text>
              </View>
            </Marker>
          ),
        )}
        {gaps.map((gap, index) => (
          <Polyline
            key={`gap-${index}`}
            coordinates={gap.map(toMap)}
            strokeColor={colors.textMuted}
            strokeWidth={3}
            lineDashPattern={[2, 10]}
          />
        ))}
        {lines.flatMap((line) =>
          line.segments.map((segment, index) => (
            <Polyline
              key={`${line.id}-${index}`}
              coordinates={segment.map(toMap)}
              strokeColor={line.color}
              strokeWidth={5}
              lineCap="round"
              lineJoin="round"
            />
          )),
        )}
        {flags.map((flag) => (
          <Marker key={flag.id} coordinate={toMap(flag)} title={flag.label} tracksViewChanges={false}>
            <View style={[styles.flag, { backgroundColor: colors.sun, borderColor: colors.surface }]}>
              <Icon name={{ ios: 'flag.fill', android: 'flag' }} size={14} color={colors.text} />
            </View>
          </Marker>
        ))}
        {photos.map((photo) => (
          <PhotoMarker key={photo.id} photo={photo} onPress={() => onPhoto?.(photo.id)} />
        ))}
        {head ? (
          <Marker coordinate={toMap(head)} anchor={{ x: 0.5, y: 0.5 }} zIndex={3} title="You are here">
            <Here />
          </Marker>
        ) : null}
      </MapView>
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
