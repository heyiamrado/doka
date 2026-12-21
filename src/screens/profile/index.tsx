import { router, type Href } from 'expo-router';
import { Alert, Linking, Pressable, StyleSheet, Switch, View } from 'react-native';

import { useProfile, useRemoveAvatar, useSetAvatar, useSignOut, useUpdateProfile } from '@/features/auth';
import { AppError } from '@/lib/app-error';
import { pickAvatar } from '@/lib/media';
import { useLifetime } from '@/features/gamification';
import { askBackgroundLocation, currencies, tripGroup, useTrips, useRecentPlaces } from '@/features/planning';
import { useAlertSettings } from '@/lib/alert-settings';
import { askNotifications } from '@/lib/notifications';
import { useAppearance, type Mode } from '@/lib/appearance';
import { usePreview } from '@/lib/preview';
import { useResetDemo } from '@/lib/query/use-reset-demo';
import { RewardsInfo } from '@/screens/points/rewards-info';
import {
  Button,
  Card,
  ChipGroup,
  ListRow,
  Screen,
  Section,
  SegmentedControl,
  Skeleton,
  Text,
  space,
  toast,
  useTheme,
} from '@/ui';

import { Passport } from './passport';
import { VisaPage } from './visa-page';

const currencyOptions = currencies.map((code) => ({ label: code, value: code }));

const modes: { label: string; value: Mode }[] = [
  { label: 'System', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

const links: { label: string; href: Href }[] = [
  { label: 'Join a trip with a code', href: '/join' },
  { label: 'Sync issues', href: '/sync-issues' },
  ...(__DEV__
    ? [
        { label: 'Component gallery', href: '/dev/gallery' as const },
        { label: 'Teleport to place', href: '/dev/teleport' as const },
      ]
    : []),
];

export function Profile() {
  const { colors } = useTheme();
  const profile = useProfile();
  const update = useUpdateProfile();
  const setAvatar = useSetAvatar();
  const removeAvatar = useRemoveAvatar();
  const signOut = useSignOut();
  const recent = useRecentPlaces();
  const reset = useResetDemo();
  const lifetime = useLifetime();
  const trips = useTrips();
  const stamped = (trips.data ?? []).filter((trip) => tripGroup(trip) !== 'upcoming');
  const me = profile.data;
  const isViewer = usePreview((state) => state.isViewer);
  const setViewer = usePreview((state) => state.setViewer);
  const mode = useAppearance((state) => state.mode);
  const setMode = useAppearance((state) => state.setMode);
  const alerts = useAlertSettings();

  const failed = (error: Error) =>
    toast(error instanceof AppError ? error.message : "Couldn't update the photo. Try again.");

  const choosePhoto = async () => {
    const uri = await pickAvatar();
    if (uri) setAvatar.mutate(uri, { onError: failed });
  };

  const changePhoto = () =>
    me?.avatarUrl
      ? Alert.alert('Profile photo', undefined, [
          { text: 'Choose a new photo', onPress: choosePhoto },
          {
            text: 'Remove photo',
            style: 'destructive',
            onPress: () => removeAvatar.mutate(undefined, { onError: failed }),
          },
          { text: 'Cancel', style: 'cancel' },
        ])
      : choosePhoto();

  const toggleBudget = async (isOn: boolean) => {
    if (isOn && !(await askNotifications())) {
      toast('Turn on notifications for DokaTrip in Settings.');
      return;
    }
    alerts.setBudget(isOn);
  };

  const turnOnNearby = async () => {
    if (!(await askNotifications())) {
      toast('Turn on notifications for DokaTrip in Settings.');
      return;
    }
    if (!(await askBackgroundLocation())) {
      toast('Nearby alerts need location set to “Allow all the time”.');
      return;
    }
    alerts.setNearby(true);
  };

  const toggleNearby = (isOn: boolean) =>
    isOn
      ? Alert.alert(
          'Nearby stop alerts',
          'Doka will let you know when you reach one of today’s stops, even when the app is closed. On the next screen, choose “Allow all the time”. Only today’s stops are watched, and you can turn this off any time.',
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Continue', onPress: turnOnNearby },
          ],
        )
      : alerts.setNearby(false);

  const confirmReset = () =>
    Alert.alert('Reset demo data?', 'All your local changes will be replaced by the demo trips.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => reset.mutate() },
    ]);

  return (
    <Screen title="Profile">
      {me ? (
        <Passport
          name={me.name}
          username={me.username}
          home={me.homeCurrency}
          photo={me.avatarUrl}
          isBusy={setAvatar.isPending || removeAvatar.isPending}
          onPhoto={changePhoto}
        />
      ) : (
        <Skeleton height={200} />
      )}
      <View style={[styles.points, { borderColor: colors.border }]}>
        {lifetime.isLoading ? (
          <Skeleton height={72} />
        ) : (
          <>
            <View style={styles.grow}>
              <Text style={[styles.number, { color: colors.text }]}>{lifetime.points}</Text>
              <Text variant="caption" tone="muted" style={styles.caps}>
                POINTS EARNED
              </Text>
              <View style={styles.reward}>
                <RewardsInfo />
              </View>
            </View>
            <View style={styles.stats}>
              <Text variant="headline">{lifetime.checkIns}</Text>
              <Text variant="caption" tone="muted">
                {lifetime.checkIns === 1 ? 'check-in' : 'check-ins'}
              </Text>
            </View>
            <View style={styles.stats}>
              <Text variant="headline">{stamped.length}</Text>
              <Text variant="caption" tone="muted">
                {stamped.length === 1 ? 'trip' : 'trips'}
              </Text>
            </View>
          </>
        )}
      </View>
      <Section title="Stamps">
        <VisaPage trips={stamped} />
      </Section>
      <Section title="Home currency">
        <ChipGroup
          options={currencyOptions}
          selected={me ? [me.homeCurrency] : []}
          onChange={([code]) => code && update.mutate({ homeCurrency: code })}
        />
      </Section>
      <Section title="Appearance">
        <SegmentedControl options={modes} value={mode} onChange={setMode} />
      </Section>
      <Section title="Alerts">
        <Card style={styles.list}>
          <ListRow
            title="Budget alerts"
            subtitle="When a trip or category reaches 80% or goes over"
            trailing={
              <Switch
                value={alerts.budget}
                onValueChange={toggleBudget}
                trackColor={{ true: colors.primary }}
                accessibilityLabel="Budget alerts"
              />
            }
          />
          <ListRow
            title="Nearby stop alerts"
            subtitle="When you reach one of today’s stops"
            trailing={
              <Switch
                value={alerts.nearby}
                onValueChange={toggleNearby}
                trackColor={{ true: colors.primary }}
                accessibilityLabel="Nearby stop alerts"
              />
            }
          />
        </Card>
      </Section>
      <Section title="More">
        <Card style={styles.list}>
          {links.map((link) => (
            <ListRow key={link.label} title={link.label} onPress={() => router.push(link.href)} />
          ))}
          {__DEV__ ? (
            <ListRow
              title="Preview as viewer"
              trailing={
                <Switch
                  value={isViewer}
                  onValueChange={setViewer}
                  trackColor={{ true: colors.primary }}
                  accessibilityLabel="Preview as viewer"
                />
              }
            />
          ) : null}
        </Card>
      </Section>
      <View style={styles.actions}>
        <Button title="Reset demo data" variant="ghost" loading={reset.isPending} onPress={confirmReset} />
        <Button
          title="Sign out"
          variant="danger"
          loading={signOut.isPending}
          onPress={() => signOut.mutate(undefined, { onSuccess: recent.clear })}
        />
      </View>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Data sources: map and places © OpenStreetMap contributors, open the licence"
        onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}
        style={({ pressed }) => [styles.sources, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text variant="caption" tone="muted" style={styles.center}>
          Data sources · Map and places © OpenStreetMap contributors · More places from TomTom and DokaTrip
          travellers
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Exchange rates by ExchangeRate-API, open their site"
        onPress={() => Linking.openURL('https://www.exchangerate-api.com')}
        style={({ pressed }) => [styles.rates, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text variant="caption" tone="muted" style={styles.center}>
          Rates By Exchange Rate API
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sources: {
    paddingTop: space.md,
  },
  rates: {
    paddingBottom: space.md,
  },
  center: {
    textAlign: 'center',
  },
  grow: {
    flex: 1,
  },
  points: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.lg,
    paddingVertical: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  number: {
    fontSize: 48,
    lineHeight: 52,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  reward: {
    marginTop: space.sm,
  },
  caps: {
    letterSpacing: 1.4,
    fontWeight: '600',
  },
  stats: {
    alignItems: 'flex-end',
  },
  list: {
    paddingVertical: space.xs,
    gap: 0,
  },
  actions: {
    gap: space.sm,
    marginTop: space.sm,
  },
});
