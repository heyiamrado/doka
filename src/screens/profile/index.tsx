import { format } from 'date-fns';
import { router, type Href } from 'expo-router';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { useProfile, useSignOut, useUpdateProfile } from '@/features/auth';
import { useLifetime } from '@/features/gamification';
import { currencies, tripGroup, useTrips } from '@/features/planning';
import { toDate } from '@/lib/dates';
import { useAppearance, type Mode } from '@/lib/appearance';
import { usePreview } from '@/lib/preview';
import { useResetDemo } from '@/lib/query/use-reset-demo';
import { RewardsInfo } from '@/screens/points/rewards-info';
import { InkStamp } from '@/screens/trips/ink-stamp';
import { codeOf, colorFor } from '@/screens/trips/stamp';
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
  useTheme,
} from '@/ui';

import { Passport } from './passport';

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

const tilts = [-12, 8, -4, 14, -9];

export function Profile() {
  const { colors } = useTheme();
  const profile = useProfile();
  const update = useUpdateProfile();
  const signOut = useSignOut();
  const reset = useResetDemo();
  const lifetime = useLifetime();
  const trips = useTrips();
  const stamped = (trips.data ?? []).filter((trip) => tripGroup(trip) !== 'upcoming');
  const me = profile.data;
  const isViewer = usePreview((state) => state.isViewer);
  const setViewer = usePreview((state) => state.setViewer);
  const mode = useAppearance((state) => state.mode);
  const setMode = useAppearance((state) => state.setMode);

  const confirmReset = () =>
    Alert.alert('Reset demo data?', 'All your local changes will be replaced by the demo trips.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => reset.mutate() },
    ]);

  return (
    <Screen title="Profile">
      {me ? <Passport name={me.name} email={me.email} home={me.homeCurrency} /> : <Skeleton height={200} />}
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
      {stamped.length > 0 ? (
        <Section title="Stamps">
          <View style={styles.stamps}>
            {stamped.map((trip, index) => (
              <Pressable
                key={trip.id}
                accessibilityRole="button"
                accessibilityLabel={`${trip.name}, ${trip.destination}`}
                onPress={() => router.push(`/trip/${trip.id}/plan`)}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <InkStamp
                  top={codeOf(trip.destination.split(',')[0] ?? trip.destination)}
                  bottom={format(toDate(trip.startDate), 'MMM yy').toUpperCase()}
                  color={colorFor(trip.id)}
                  tilt={tilts[index % tilts.length]}
                  size={84}
                />
              </Pressable>
            ))}
          </View>
        </Section>
      ) : null}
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
          onPress={() => signOut.mutate()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  stamps: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
    paddingVertical: space.sm,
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
