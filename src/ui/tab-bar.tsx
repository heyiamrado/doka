import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from './text';
import { motion, radius, shadow, space, useTheme } from './theme';

export const tabBarHeight = 64;
export const tabBarGap = space.md;

const timing = { duration: motion.base, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System };

type ItemProps = {
  title: string;
  isActive: boolean;
  icon: (color: string) => ReactNode;
  onPress: () => void;
};

function TabItem({ title, isActive, icon, onPress }: ItemProps) {
  const { colors } = useTheme();
  const progress = useSharedValue(isActive ? 1 : 0);
  const [labelWidth, setLabelWidth] = useState(0);

  useEffect(() => {
    progress.set(withTiming(isActive ? 1 : 0, timing));
  }, [isActive, progress]);

  const bubble = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value * 2),
    transform: [{ scale: 0.85 + progress.value * 0.15 }],
  }));
  const label = useAnimatedStyle(() => ({
    width: labelWidth * progress.value,
    marginLeft: space.sm * progress.value,
    opacity: progress.value,
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={title}
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={styles.slot}
    >
      <Text
        variant="callout"
        numberOfLines={1}
        style={[styles.text, styles.measure]}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        onLayout={(event) => setLabelWidth(Math.ceil(event.nativeEvent.layout.width) + 2)}
      >
        {title}
      </Text>
      <Animated.View style={[styles.bubble, { backgroundColor: colors.primary }, bubble]} />
      <View style={styles.content}>
        {icon(isActive ? colors.onPrimary : colors.textMuted)}
        <Animated.View style={[styles.label, label]}>
          <Text
            variant="callout"
            tone="onPrimary"
            numberOfLines={1}
            style={[styles.text, { width: labelWidth }]}
          >
            {title}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

export function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { bottom: insets.bottom + tabBarGap, backgroundColor: colors.surface, boxShadow: shadow.sheet },
      ]}
    >
      {state.routes.map((route, index) => {
        const isActive = index === state.index;
        const options = descriptors[route.key]?.options;
        return (
          <TabItem
            key={route.key}
            title={options?.title ?? route.name}
            isActive={isActive}
            icon={(color) => options?.tabBarIcon?.({ focused: isActive, color, size: 26 })}
            onPress={() => {
              if (isActive) return;
              Haptics.selectionAsync();
              navigateToTab(route.key);
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: space.xl,
    right: space.xl,
    height: tabBarHeight,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
  },
  slot: {
    flex: 1,
    height: tabBarHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    position: 'absolute',
    left: space.xs,
    right: space.xs,
    height: 48,
    borderRadius: radius.pill,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    height: 22,
    overflow: 'hidden',
  },
  text: {
    position: 'absolute',
    fontWeight: '600',
  },
  measure: {
    opacity: 0,
  },
});
