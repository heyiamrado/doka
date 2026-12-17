import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';

import { useTrip, useTripLive } from '@/features/planning';
import { useBudgetWatch } from '@/screens/budget/use-budget-watch';
import { SectionTabs } from '@/screens/section-tabs';
import { TripHeader } from '@/screens/trip-header';
import { Button, EmptyState, space, useTheme } from '@/ui';

function SectionBar({ state, descriptors, tripId }: BottomTabBarProps & { tripId: string }) {
  const { colors } = useTheme();
  const options = state.routes.map((route) => ({
    value: route.key,
    label: descriptors[route.key]?.options.title ?? route.name,
  }));
  const active = state.routes[state.index]?.key ?? '';
  return (
    <View style={[styles.bar, { backgroundColor: colors.bg }]}>
      <TripHeader tripId={tripId} />
      <SectionTabs
        options={options}
        value={active}
        onChange={(key) => {
          const name = state.routes.find((route) => route.key === key)?.name;
          if (name) router.navigate(`/trip/${tripId}/${name}` as Href);
        }}
      />
    </View>
  );
}

export default function SectionsLayout() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const trip = useTrip(tripId);
  useBudgetWatch(tripId);
  useTripLive(tripId);

  if (trip.isError) {
    return (
      <EmptyState
        title="This trip is gone"
        message="It may have been deleted or you were removed."
        pose="oops"
      >
        <Button title="Back to trips" onPress={() => router.dismissTo('/')} />
      </EmptyState>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: trip.data?.name ?? '' }} />
      <Tabs
        tabBar={(props) => <SectionBar {...props} tripId={tripId} />}
        screenOptions={{ headerShown: false, tabBarPosition: 'top', freezeOnBlur: true }}
      >
        <Tabs.Screen name="plan" options={{ title: 'Plan' }} />
        <Tabs.Screen name="budget" options={{ title: 'Budget' }} />
        <Tabs.Screen name="split" options={{ title: 'Split' }} />
        <Tabs.Screen name="journey" options={{ title: 'Journey' }} />
        <Tabs.Screen name="points" options={{ title: 'Points' }} />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: space.lg,
    gap: space.sm,
  },
});
