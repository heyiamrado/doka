import { router, type ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { report } from '@/lib/crash';
import { Button, EmptyState, space, useTheme } from '@/ui';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const { colors } = useTheme();

  useEffect(() => report(error), [error]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
      <EmptyState
        pose="oops"
        title="Something went wrong"
        message="This screen hit a problem. Your trips and plans are safe."
      >
        <View style={styles.actions}>
          <Button title="Try again" onPress={retry} />
          <Button title="Go to my trips" variant="ghost" onPress={() => router.replace('/')} />
        </View>
      </EmptyState>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: space.lg,
  },
  actions: {
    alignSelf: 'stretch',
    gap: space.sm,
  },
});
