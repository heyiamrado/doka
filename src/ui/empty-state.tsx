import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Mascot, type MascotPose } from './mascot';
import { Text } from './text';
import { space } from './theme';

type Props = {
  title: string;
  message?: string;
  pose?: MascotPose;
  children?: ReactNode;
};

export function EmptyState({ title, message, pose = 'explore', children }: Props) {
  return (
    <View style={styles.container}>
      <Mascot pose={pose} size={168} />
      <View style={styles.text}>
        <Text variant="title" style={styles.center}>
          {title}
        </Text>
        {message ? (
          <Text tone="muted" style={styles.center}>
            {message}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: space.lg,
    paddingVertical: space.xl,
  },
  text: {
    gap: space.sm,
    maxWidth: 320,
  },
  center: {
    textAlign: 'center',
  },
});
