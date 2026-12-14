import { router } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { useStartDay } from '@/features/journey';
import { askLocation } from '@/lib/gps';
import { useLocationAccess } from '@/lib/location-access';
import { Button, Doka, Icon, Screen, Text, space, toast, useTheme, type IconName } from '@/ui';

const reasons: { icon: IconName; text: string }[] = [
  {
    icon: { ios: 'hand.tap.fill', android: 'touch_app' },
    text: 'Only while your day is on. You start and end it.',
  },
  {
    icon: { ios: 'person.2.fill', android: 'group' },
    text: 'Your trip group sees the route. Turn it off in trip settings.',
  },
  { icon: { ios: 'iphone', android: 'smartphone' }, text: 'Keep the app open while you walk.' },
];

export function LocationAccess({ tripId, dayId }: { tripId: string; dayId: string }) {
  const { colors } = useTheme();
  const { access, setAccess } = useLocationAccess();
  const start = useStartDay(tripId);
  const isDenied = access === 'denied';

  const allow = async () => {
    if ((await askLocation()) === 'denied') return;
    start.mutate(dayId, {
      onSuccess: () => router.back(),
      onError: (error) => toast(error.message || "Couldn't start the day.", { isError: true }),
    });
  };
  const later = () => {
    setAccess('denied');
    router.back();
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <Doka pose={isDenied ? 'shy' : 'explore'} size={150} />
        <Text variant="title" style={styles.center}>
          {isDenied ? 'Location is off' : 'Let Doka draw your day'}
        </Text>
        <Text variant="body" tone="muted" style={styles.center}>
          {isDenied
            ? 'Turn on location for TripWithDoka in Settings, then come back to start your day.'
            : 'Doka uses your location to draw the route you walk and to check you in at stops.'}
        </Text>
      </View>
      {isDenied ? null : (
        <View style={styles.reasons}>
          {reasons.map((reason) => (
            <View key={reason.text} style={styles.reason}>
              <Icon name={reason.icon} size={22} color={colors.primary} />
              <Text variant="callout" style={styles.grow}>
                {reason.text}
              </Text>
            </View>
          ))}
        </View>
      )}
      {isDenied ? (
        <>
          <Button title="Open Settings" onPress={() => Linking.openSettings()} />
          <Button title="I turned it on" variant="secondary" loading={start.isPending} onPress={allow} />
        </>
      ) : (
        <>
          <Button title="Allow location" loading={start.isPending} onPress={allow} />
          <Button title="Not now" variant="ghost" onPress={later} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.lg,
  },
  center: {
    textAlign: 'center',
  },
  reasons: {
    gap: space.lg,
    paddingVertical: space.md,
  },
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
});
