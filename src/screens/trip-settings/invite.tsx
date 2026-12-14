import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';

import type { Trip } from '@/features/planning';
import { Button, Card, Text, radius, space, useTheme } from '@/ui';

export function Invite({ trip }: { trip: Trip }) {
  const { colors } = useTheme();
  const [isCopied, setCopied] = useState(false);
  const link = `tripwithdoka://join/${trip.inviteCode}`;

  const copy = async () => {
    await Clipboard.setStringAsync(trip.inviteCode);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };

  const share = () =>
    Share.share({
      message: `Join my trip “${trip.name}” on TripWithDoka with code ${trip.inviteCode}: ${link}`,
    });

  return (
    <Card>
      <Text variant="headline">Invite friends</Text>
      <View style={[styles.code, { backgroundColor: colors.primarySoft }]}>
        <Text
          variant="display"
          tone="primary"
          style={styles.letters}
          accessibilityLabel={trip.inviteCode.split('').join(' ')}
        >
          {trip.inviteCode}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          title={isCopied ? 'Copied!' : 'Copy code'}
          variant="secondary"
          onPress={copy}
          style={styles.action}
        />
        <Button title="Share invite" onPress={share} style={styles.action} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  code: {
    alignItems: 'center',
    paddingVertical: space.lg,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  letters: {
    letterSpacing: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  action: {
    flex: 1,
  },
});
