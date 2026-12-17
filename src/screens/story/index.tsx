import { formatDistanceToNowStrict } from 'date-fns';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Avatar, Button, Icon, Text, gold, space } from '@/ui';

import { useSeen } from './seen';
import { useReels } from './use-reels';

const duration = 5000;

function Segment({ state, progress }: { state: 'done' | 'now' | 'next'; progress: SharedValue<number> }) {
  const fill = useAnimatedStyle(() => ({
    width: `${(state === 'done' ? 1 : state === 'now' ? progress.get() : 0) * 100}%`,
  }));
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, fill]} />
    </View>
  );
}

export function Story({ tripId, userId }: { tripId: string; userId: string }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reels = useReels(tripId);
  const see = useSeen((state) => state.see);
  const [spot, setSpot] = useState({ who: userId, index: 0 });
  const progress = useSharedValue(0);
  const isHeld = useRef(false);
  const at = reels.findIndex((reel) => reel.id === spot.who);
  const reel = reels[at];
  const photo = reel?.slides[spot.index];
  const photoId = photo?.id;

  const play = (left: number) => {
    progress.set(
      withTiming(1, { duration: duration * left, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(go, 1);
      }),
    );
  };

  const restart = () => {
    progress.set(0);
    play(1);
  };

  function go(step: 1 | -1) {
    if (!reel) return;
    const index = spot.index + step;
    if (index >= 0 && index < reel.slides.length) return setSpot({ who: spot.who, index });
    const other = reels[at + step];
    if (other) return setSpot({ who: other.id, index: step === 1 ? 0 : other.slides.length - 1 });
    if (step === 1) return router.back();
    restart();
  }

  const begin = useEffectEvent(() => {
    if (!photo) return;
    see(photo.id);
    restart();
    const upcoming = reel?.slides[spot.index + 1] ?? reels[at + 1]?.slides[0];
    if (upcoming && typeof upcoming.source.uri === 'string') Image.prefetch(upcoming.source.uri);
  });

  useEffect(() => {
    if (!photoId) return;
    begin();
    return () => cancelAnimation(progress);
  }, [photoId, progress]);

  function hold() {
    isHeld.current = true;
    cancelAnimation(progress);
  }
  function release() {
    if (!isHeld.current) return;
    isHeld.current = false;
    play(1 - progress.get());
  }

  const drag = useSharedValue(0);
  const close = () => router.back();
  const pan = Gesture.Pan()
    .activeOffsetY(15)
    .failOffsetX([-25, 25])
    .onStart(() => scheduleOnRN(hold))
    .onUpdate((event) => drag.set(Math.max(event.translationY, 0)))
    .onEnd((event) => {
      if (event.translationY > 120 || event.velocityY > 900) {
        scheduleOnRN(close);
        return;
      }
      drag.set(withSpring(0, { duration: 300 }));
      scheduleOnRN(release);
    });
  const card = useAnimatedStyle(() => ({
    transform: [{ translateY: drag.get() }, { scale: 1 - Math.min(drag.get() / 1500, 0.12) }],
    borderRadius: drag.get() > 0 ? 18 : 0,
  }));
  const shade = useAnimatedStyle(() => ({ opacity: 1 - Math.min(drag.get() / 500, 0.9) }));

  if (!reel || !photo) {
    return <View style={styles.screen} />;
  }

  const tap = (event: GestureResponderEvent) => {
    go(event.nativeEvent.locationX < width / 3 ? -1 : 1);
  };
  return (
    <View style={styles.root}>
      <Animated.View style={[styles.shade, shade]} />
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.screen, card]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={tap}
            onLongPress={hold}
            onPressOut={release}
            delayLongPress={200}
            accessibilityRole="button"
            accessibilityLabel="Tap right for next photo, left for previous, hold to pause"
          >
            <Image
              source={photo.source}
              style={StyleSheet.absoluteFill}
              contentFit="contain"
              transition={150}
            />
          </Pressable>
          <View style={[styles.top, { paddingTop: insets.top + space.sm }]} pointerEvents="box-none">
            <View style={styles.bars}>
              {reel.slides.map((item, position) => (
                <Segment
                  key={item.id}
                  state={position < spot.index ? 'done' : position === spot.index ? 'now' : 'next'}
                  progress={progress}
                />
              ))}
            </View>
            <View style={styles.head} pointerEvents="box-none">
              {reel.kind === 'featured' ? (
                <View style={styles.star}>
                  <Text variant="callout" style={styles.starText}>
                    ★
                  </Text>
                </View>
              ) : (
                <Avatar name={reel.name} size={32} />
              )}
              <Text variant="headline" style={styles.light}>
                {reel.kind === 'me' ? 'You' : reel.kind === 'featured' ? 'Featured' : reel.name}
              </Text>
              <Text variant="caption" style={styles.soft}>
                {photo.takenAt ? formatDistanceToNowStrict(photo.takenAt) : reel.name}
              </Text>
              <View style={styles.grow} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close story"
                hitSlop={12}
                onPress={() => router.back()}
              >
                <Icon name={{ ios: 'xmark', android: 'close' }} size={24} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
          {photo.caption || photo.placeId ? (
            <View
              style={[styles.bottom, { paddingBottom: insets.bottom + space.lg }]}
              pointerEvents="box-none"
            >
              {photo.caption ? (
                <Text variant={photo.placeId ? 'title' : 'body'} style={styles.light}>
                  {photo.caption}
                </Text>
              ) : null}
              {photo.placeId ? (
                <Button
                  title="View place"
                  variant="gold"
                  onPress={() => {
                    hold();
                    router.replace({
                      pathname: '/trip/[tripId]/place/[placeId]',
                      params: { tripId, placeId: photo.placeId ?? '' },
                    });
                  }}
                />
              ) : null}
            </View>
          ) : null}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#05070F',
  },
  top: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: space.md,
    gap: space.sm,
    backgroundImage: 'linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, transparent 100%)',
    paddingBottom: space.lg,
  },
  bars: {
    flexDirection: 'row',
    gap: 4,
  },
  track: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  star: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: gold.foil,
  },
  starText: {
    color: gold.ink,
    fontWeight: '800',
  },
  grow: {
    flex: 1,
  },
  light: {
    color: '#FFFFFF',
  },
  soft: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.xxl,
    gap: space.md,
    backgroundImage: 'linear-gradient(0deg, rgba(0, 0, 0, 0.6) 0%, transparent 100%)',
  },
});
