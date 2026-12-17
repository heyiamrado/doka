import { router, type Href } from 'expo-router';
import { Alert, StyleSheet, Switch, View } from 'react-native';

import { useProfile, useSignOut, useUpdateProfile } from '@/features/auth';
import { useLifetime } from '@/features/gamification';
import { currencies } from '@/features/planning';
import { useAppearance, type Mode } from '@/lib/appearance';
import { usePreview } from '@/lib/preview';
import { useResetDemo } from '@/lib/query/use-reset-demo';
import {
  Avatar,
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

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function Profile() {
  const { colors } = useTheme();
  const profile = useProfile();
  const update = useUpdateProfile();
  const signOut = useSignOut();
  const reset = useResetDemo();
  const lifetime = useLifetime();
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
      {me ? (
        <View style={styles.person}>
          <Avatar name={me.name} size={56} />
          <View style={styles.grow}>
            <Text variant="title" numberOfLines={1}>
              {me.name}
            </Text>
            <Text variant="callout" tone="muted" numberOfLines={1}>
              {me.email}
            </Text>
          </View>
        </View>
      ) : (
        <Skeleton height={56} />
      )}
      <Card>
        {lifetime.isLoading ? (
          <Skeleton height={88} />
        ) : (
          <View style={styles.points}>
            <Text variant="callout" tone="muted">
              Your points
            </Text>
            <Text variant="display" style={styles.number}>
              {lifetime.points}
            </Text>
            <Text variant="callout" tone="muted">
              {plural(lifetime.checkIns, 'check-in')} · {plural(lifetime.trips, 'trip')}
            </Text>
          </View>
        )}
      </Card>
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
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
    gap: 2,
  },
  points: {
    gap: space.xs,
  },
  number: {
    fontVariant: ['tabular-nums'],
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
