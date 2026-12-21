import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { ShareIntentProvider } from 'expo-share-intent';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useProfile, useSession, useSignOut } from '@/features/auth';
import { useStopAlerts } from '@/features/planning';
import { AppError } from '@/lib/app-error';
import { startCrashReports } from '@/lib/crash';
import { queryClient } from '@/lib/query/client';
import { useOpenShare } from '@/screens/share/use-open-share';
import { useSync } from '@/screens/use-sync';
import { TripSettingsButton } from '@/screens/trip-settings-button';
import { Busy, Toaster, useTheme } from '@/ui';
import { useApplyAppearance } from '@/lib/appearance';
import { useGpsWatch } from '@/lib/gps';
import { useNotificationLinks } from '@/lib/notifications';
import { useIsSaving } from '@/lib/query/use-is-saving';

export { ErrorBoundary } from '@/screens/error-screen';

const sheet = {
  presentation: 'formSheet' as const,
  headerShown: false,
  sheetGrabberVisible: true,
  sheetAllowedDetents: [0.6, 1],
};

SplashScreen.preventAutoHideAsync();
startCrashReports();

export default function RootLayout() {
  return (
    <ShareIntentProvider>
      <GestureHandlerRootView style={styles.root}>
        <QueryClientProvider client={queryClient}>
          <Navigator />
        </QueryClientProvider>
      </GestureHandlerRootView>
    </ShareIntentProvider>
  );
}

function Navigator() {
  useGpsWatch();
  useApplyAppearance();
  const isSaving = useIsSaving();
  const { colors, scheme } = useTheme();
  const session = useSession();
  const isReady = !session.isPending;
  const isSignedIn = !!session.data;
  const profile = useProfile();
  const isWaiting = isSignedIn && profile.isPending;
  const needsSetup = isSignedIn && !!profile.data && !profile.data.username;
  const { mutate: leave } = useSignOut();
  useSync(isSignedIn);
  const isExpired = profile.error instanceof AppError && profile.error.code === 'auth';

  useEffect(() => {
    if (isExpired) leave();
  }, [isExpired, leave]);
  useOpenShare(isReady && isSignedIn);
  useStopAlerts(isSignedIn);
  useNotificationLinks(isReady && isSignedIn && !needsSetup && !isWaiting);

  useEffect(() => {
    if (isReady && !isWaiting) SplashScreen.hideAsync();
  }, [isReady, isWaiting]);

  if (!isReady || isWaiting) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.bg,
      card: colors.bg,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          headerStyle: { backgroundColor: colors.bg },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Protected guard={needsSetup} redirectTo="(app)/(tabs)">
          <Stack.Screen name="(app)/setup" options={{ headerShown: false, gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected
          guard={isSignedIn && !needsSetup}
          redirectTo={needsSetup ? '(app)/setup' : '(auth)/welcome'}
        >
          <Stack.Screen name="(app)/(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(app)/trip/new" options={{ presentation: 'modal', title: 'New trip' }} />
          <Stack.Screen
            name="(app)/trip/[tripId]/(sections)"
            options={({ route }) => ({
              title: 'Trip',
              headerRight: () => <TripSettingsButton tripId={(route.params as { tripId: string }).tripId} />,
            })}
          />
          <Stack.Screen name="(app)/trip/[tripId]/settings" options={{ title: 'Trip settings' }} />
          <Stack.Screen
            name="(app)/trip/[tripId]/stop/new"
            options={{ presentation: 'modal', title: 'Add stop' }}
          />
          <Stack.Screen name="(app)/trip/[tripId]/stop/[stopId]" options={{ title: 'Stop' }} />
          <Stack.Screen
            name="(app)/trip/[tripId]/navigate/[stopId]"
            options={{ headerShown: false, presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="(app)/trip/[tripId]/expense/new"
            options={{ presentation: 'modal', title: 'Add expense' }}
          />
          <Stack.Screen name="(app)/trip/[tripId]/expense/[expenseId]" options={{ title: 'Expense' }} />
          <Stack.Screen name="(app)/share" options={{ title: 'Add receipt' }} />
          <Stack.Screen name="(app)/trip/[tripId]/settle" options={sheet} />
          <Stack.Screen
            name="(app)/trip/[tripId]/budget-edit"
            options={{ presentation: 'modal', title: 'Edit budget' }}
          />
          <Stack.Screen
            name="(app)/trip/[tripId]/location"
            options={{ presentation: 'modal', title: 'Location' }}
          />
          <Stack.Screen name="(app)/trip/[tripId]/category/[category]" options={{ title: 'Category' }} />
          <Stack.Screen name="(app)/trip/[tripId]/leg/[legId]" options={sheet} />
          <Stack.Screen name="(app)/trip/[tripId]/check-in" options={sheet} />
          <Stack.Screen
            name="(app)/trip/[tripId]/photo/[photoId]"
            options={{ presentation: 'fullScreenModal', animation: 'fade', headerShown: false }}
          />
          <Stack.Screen
            name="(app)/trip/[tripId]/story/[userId]"
            options={{ presentation: 'transparentModal', animation: 'fade', headerShown: false }}
          />
          <Stack.Screen
            name="(app)/trip/[tripId]/replay"
            options={{ presentation: 'modal', title: 'Replay' }}
          />
          <Stack.Screen name="(app)/trip/[tripId]/summary" options={{ title: 'Trip summary' }} />
          <Stack.Screen name="(app)/trip/[tripId]/place/[placeId]" options={{ headerShown: false }} />
          <Stack.Screen name="(app)/sync-issues" options={sheet} />
          <Stack.Screen name="(app)/dev/gallery" options={{ title: 'Gallery' }} />
          <Stack.Screen name="(app)/dev/teleport" options={{ title: 'Teleport' }} />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn} redirectTo={needsSetup ? '(app)/setup' : '(app)/(tabs)'}>
          <Stack.Screen name="(auth)/welcome" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/sign-in" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/sign-up" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Screen name="join/index" options={{ title: 'Join trip' }} />
        <Stack.Screen name="join/[code]" options={{ title: 'Join trip' }} />
        <Stack.Screen name="join/scan" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Toaster />
      <Busy isBusy={isSaving} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
