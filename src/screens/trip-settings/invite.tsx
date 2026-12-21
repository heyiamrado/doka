import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Alert, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { showCode, useNewInviteCode, type Trip } from '@/features/planning';
import { Button, Card, Text, radius, space, useTheme } from '@/ui';

export function Invite({ trip, inviteCode, isOwner }: { trip: Trip; inviteCode: string; isOwner: boolean }) {
  const { colors } = useTheme();
  const [isCopied, setCopied] = useState(false);
  const renew = useNewInviteCode(trip.id);
  const code = showCode(inviteCode);
  const link = `tripwithdoka://join/${inviteCode}`;

  const copy = async () => {
    await Clipboard.setStringAsync(code);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };

  const share = () =>
    Share.share({
      message: `Join my trip “${trip.name}” on DokaTrip with code ${code}: ${link}`,
    });

  return (
    <Card>
      <Text variant="headline">Invite friends</Text>
      <View style={[styles.code, { backgroundColor: colors.primarySoft }]}>
        <View style={styles.qr} accessibilityLabel="QR code to join this trip">
          <QRCode value={link} size={176} color="#0E1A3A" backgroundColor="#FFFFFF" ecl="M" />
        </View>
        <Text
          variant="display"
          tone="primary"
          style={styles.letters}
          accessibilityLabel={inviteCode.split('').join(' ')}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {code}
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
      {isOwner ? (
        <Button
          title="Get a new code"
          variant="ghost"
          loading={renew.isPending}
          onPress={() =>
            Alert.alert(
              'Get a new code?',
              'The current code and link stop working. Friends who haven’t joined yet need the new one.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'New code',
                  onPress: () => renew.mutate(undefined, { onSuccess: () => setCopied(false) }),
                },
              ],
            )
          }
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  code: {
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.lg,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  qr: {
    padding: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: '#FFFFFF',
  },
  letters: {
    letterSpacing: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  action: {
    flex: 1,
  },
});
