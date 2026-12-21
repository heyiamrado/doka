import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Doka, Text, space, useTheme } from '@/ui';

export { ErrorBoundary } from '@/screens/error-screen';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.primarySoft }]}>
      <View style={styles.hero}>
        <Doka pose="hello" size={240} />
        <Text variant="display" style={styles.center}>
          DokaTrip
        </Text>
        <Text tone="muted" style={styles.center}>
          Plan the trip, split the bills, map the memories and collect points along the way.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button title="Create account" size="lg" onPress={() => router.push('/sign-up')} />
        <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: space.xl,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  center: {
    textAlign: 'center',
  },
  actions: {
    gap: space.sm,
  },
});
