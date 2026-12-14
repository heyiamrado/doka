import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { TripSettingsButton } from '@/screens/trip-settings-button';
import { useTheme } from '@/ui';

const sheet = {
  presentation: 'formSheet' as const,
  headerShown: false,
  sheetGrabberVisible: true,
  sheetAllowedDetents: [0.6, 1],
};

export default function RootLayout() {
  const { colors, scheme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.bg, card: colors.bg, text: colors.text, border: colors.border },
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
        }}>
        <Stack.Screen name="(app)/(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/welcome" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/sign-in" options={{ title: 'Sign in' }} />
        <Stack.Screen name="(auth)/sign-up" options={{ title: 'Create account' }} />
        <Stack.Screen name="(app)/trip/new" options={{ presentation: 'modal', title: 'New trip' }} />
        <Stack.Screen
          name="(app)/trip/[tripId]/(sections)"
          options={({ route }) => ({
            title: 'Trip',
            headerRight: () => <TripSettingsButton tripId={(route.params as { tripId: string }).tripId} />,
          })}
        />
        <Stack.Screen name="(app)/trip/[tripId]/settings" options={{ title: 'Trip settings' }} />
        <Stack.Screen name="(app)/trip/[tripId]/stop/new" options={{ presentation: 'modal', title: 'Add stop' }} />
        <Stack.Screen name="(app)/trip/[tripId]/stop/[stopId]" options={sheet} />
        <Stack.Screen name="(app)/trip/[tripId]/expense/new" options={sheet} />
        <Stack.Screen name="(app)/trip/[tripId]/expense/[expenseId]" options={{ title: 'Expense' }} />
        <Stack.Screen name="(app)/trip/[tripId]/settle" options={sheet} />
        <Stack.Screen name="(app)/trip/[tripId]/leg/[legId]" options={sheet} />
        <Stack.Screen name="(app)/trip/[tripId]/check-in" options={sheet} />
        <Stack.Screen name="(app)/trip/[tripId]/photo/[photoId]" options={{ presentation: 'modal', title: 'Photo' }} />
        <Stack.Screen name="(app)/trip/[tripId]/replay" options={{ presentation: 'modal', title: 'Replay' }} />
        <Stack.Screen name="(app)/sync-issues" options={sheet} />
        <Stack.Screen name="(app)/dev/gallery" options={{ title: 'Gallery' }} />
        <Stack.Screen name="join/[code]" options={{ title: 'Join trip' }} />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}
