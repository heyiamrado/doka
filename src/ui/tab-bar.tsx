import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from './text';
import { radius, shadow, space, useTheme } from './theme';

export const tabBarHeight = 64;
export const tabBarGap = space.md;

const springy = LinearTransition.springify().damping(18).stiffness(180);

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
        const title = options?.title ?? route.name;
        const color = isActive ? colors.onPrimary : colors.textMuted;
        const press = () => {
          if (isActive) return;
          Haptics.selectionAsync();
          navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={title}
            accessibilityState={{ selected: isActive }}
            onPress={press}
            style={styles.slot}
          >
            <Animated.View
              layout={springy}
              style={[
                styles.item,
                isActive && { backgroundColor: colors.primary, paddingHorizontal: space.lg },
              ]}
            >
              {options?.tabBarIcon?.({ focused: isActive, color, size: 26 })}
              {isActive ? (
                <Animated.View entering={FadeIn.duration(180)}>
                  <Text variant="headline" tone="onPrimary">
                    {title}
                  </Text>
                </Animated.View>
              ) : null}
            </Animated.View>
          </Pressable>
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
    justifyContent: 'space-around',
    paddingHorizontal: space.sm,
  },
  slot: {
    height: tabBarHeight,
    justifyContent: 'center',
  },
  item: {
    height: 48,
    minWidth: 48,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
});
