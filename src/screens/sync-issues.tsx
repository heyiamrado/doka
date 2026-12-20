import { StyleSheet, View } from 'react-native';

import { useSyncIssues } from '@/features/money';
import { Button, Card, EmptyState, Screen, Text, space } from '@/ui';

export function SyncIssues() {
  const { issues, retry, discard } = useSyncIssues();
  if (!issues.length) {
    return (
      <Screen title="Sync issues">
        <EmptyState
          title="All synced"
          message="Changes the server couldn’t take will show here."
          pose="cheer"
        />
      </Screen>
    );
  }
  return (
    <Screen title="Sync issues">
      <Text tone="muted">
        The server didn’t take these changes. Try again, or discard to go back to what the trip has now.
      </Text>
      {issues.map((issue) => (
        <Card key={issue.id}>
          <View style={styles.issue}>
            <Text variant="headline">{issue.title}</Text>
            <Text variant="caption" tone="muted">
              {issue.trip}
            </Text>
            <Text variant="callout" tone="danger">
              {issue.error}
            </Text>
            <View style={styles.actions}>
              <Button title="Try again" size="sm" variant="secondary" onPress={() => retry(issue.id)} />
              <Button
                title="Discard"
                size="sm"
                variant="ghost"
                onPress={() => discard(issue.id, issue.tripId)}
              />
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  issue: {
    gap: space.xs,
    padding: space.md,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
});
