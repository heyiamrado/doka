import { StyleSheet, View } from 'react-native';

import type { DaySession } from '@/features/journey';
import type { Access } from '@/lib/location-access';
import { Button, Text, space } from '@/ui';

type Props = {
  session?: DaySession;
  when: 'past' | 'today' | 'future';
  canRecord: boolean;
  access: Access;
  isAtEnd: boolean;
  isBusy: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onAccess: () => void;
  onReplay: () => void;
};

export function Controls(props: Props) {
  const { session, when, canRecord, access, isAtEnd, isBusy } = props;

  if (session?.status === 'ended') {
    return (
      <View style={styles.column}>
        <Button title="Replay day" variant="secondary" onPress={props.onReplay} />
        <Text variant="callout" tone="muted">
          Day complete. Pull up to see each leg.
        </Text>
      </View>
    );
  }
  if (session && canRecord) {
    return (
      <View style={styles.column}>
        {isAtEnd ? (
          <Text variant="callout" tone="muted">
            You reached the last stop. End the day when you are ready.
          </Text>
        ) : null}
        <View style={styles.row}>
          {session.status === 'active' ? (
            <Button
              title="Pause"
              variant="secondary"
              style={styles.grow}
              disabled={isBusy}
              onPress={props.onPause}
            />
          ) : (
            <Button
              title="Resume"
              variant="secondary"
              style={styles.grow}
              disabled={isBusy}
              onPress={props.onResume}
            />
          )}
          <Button
            title="End day"
            variant={isAtEnd ? 'primary' : 'danger'}
            style={styles.grow}
            disabled={isBusy}
            onPress={props.onEnd}
          />
        </View>
      </View>
    );
  }
  if (when === 'future') {
    return (
      <Text variant="callout" tone="muted">
        This day is still ahead. Your route will appear here.
      </Text>
    );
  }
  if (when === 'past' || !canRecord) {
    return (
      <Text variant="callout" tone="muted">
        No route was recorded this day.
      </Text>
    );
  }
  if (access === 'denied') {
    return (
      <View style={styles.row}>
        <Text variant="callout" tone="warning" style={styles.grow}>
          {"Location is off, so Doka can't draw your route."}
        </Text>
        <Button title="Turn on" size="sm" onPress={props.onAccess} />
      </View>
    );
  }
  return <Button title="Start day" loading={isBusy} onPress={props.onStart} />;
}

const styles = StyleSheet.create({
  column: {
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
});
