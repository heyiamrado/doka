import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBar, TabIcon, tabBarGap, tabBarHeight, type TabIconName } from '@/ui';

function icon(name: TabIconName) {
  return function TabBarIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <TabIcon name={name} color={color} active={focused} />;
  };
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        freezeOnBlur: true,
        sceneStyle: { paddingBottom: insets.bottom + tabBarHeight + tabBarGap },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trips', tabBarIcon: icon('trips') }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: icon('explore') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('profile') }} />
    </Tabs>
  );
}
