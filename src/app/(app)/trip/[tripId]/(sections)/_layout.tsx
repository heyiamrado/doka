import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';

import { SegmentedControl, space, useTheme } from '@/ui';

function SectionBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const options = state.routes.map((route) => ({
    value: route.key,
    label: descriptors[route.key]?.options.title ?? route.name,
  }));
  const active = state.routes[state.index]?.key ?? '';
  return (
    <View style={[styles.bar, { backgroundColor: colors.bg }]}>
      <SegmentedControl options={options} value={active} onChange={navigateToTab} />
    </View>
  );
}

export default function SectionsLayout() {
  return (
    <Tabs
      tabBar={(props) => <SectionBar {...props} />}
      screenOptions={{ headerShown: false, tabBarPosition: 'top' }}
    >
      <Tabs.Screen name="plan" options={{ title: 'Plan' }} />
      <Tabs.Screen name="budget" options={{ title: 'Budget' }} />
      <Tabs.Screen name="split" options={{ title: 'Split' }} />
      <Tabs.Screen name="journey" options={{ title: 'Journey' }} />
      <Tabs.Screen name="points" options={{ title: 'Points' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
});
