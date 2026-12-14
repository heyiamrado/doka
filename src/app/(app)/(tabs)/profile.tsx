import { router, type Href } from 'expo-router';
import { Alert, Switch } from 'react-native';

import { useProfile, useSignOut, useUpdateProfile } from '@/features/auth';
import { currencies } from '@/features/planning';
import { useAppearance, type Mode } from '@/lib/appearance';
import { usePreview } from '@/lib/preview';
import { Progress } from '@/screens/badges/progress';
import { useResetDemo } from '@/lib/query/use-reset-demo';
import { Avatar, Button, Card, ChipGroup, ListRow, Screen, Skeleton, Text, useTheme } from '@/ui';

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

export default function ProfileScreen() {
  const profile = useProfile();
  const update = useUpdateProfile();
  const signOut = useSignOut();
  const reset = useResetDemo();
  const me = profile.data;
  const { colors } = useTheme();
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
      <Card>
        {me ? (
          <ListRow title={me.name} subtitle={me.email} leading={<Avatar name={me.name} size={52} />} />
        ) : (
          <Skeleton height={52} />
        )}
      </Card>
      <Progress />
      <Card>
        <Text variant="headline">Home currency</Text>
        <Text variant="callout" tone="muted">
          Totals across trips are shown in this currency.
        </Text>
        <ChipGroup
          options={currencyOptions}
          selected={me ? [me.homeCurrency] : []}
          onChange={([code]) => code && update.mutate({ homeCurrency: code })}
        />
      </Card>
      <Card>
        <Text variant="headline">Appearance</Text>
        <Text variant="callout" tone="muted">
          System follows your phone’s light or dark setting.
        </Text>
        <ChipGroup options={modes} selected={[mode]} onChange={([value]) => value && setMode(value)} />
      </Card>
      <Card>
        {links.map((link) => (
          <ListRow key={link.label} title={link.label} onPress={() => router.push(link.href)} />
        ))}
      </Card>
      {__DEV__ ? (
        <Card>
          <ListRow
            title="Preview as viewer"
            subtitle="Hide edit controls to check the read-only layout."
            trailing={
              <Switch
                value={isViewer}
                onValueChange={setViewer}
                trackColor={{ true: colors.primary }}
                accessibilityLabel="Preview as viewer"
              />
            }
          />
        </Card>
      ) : null}
      <Button title="Reset demo data" variant="secondary" loading={reset.isPending} onPress={confirmReset} />
      <Button
        title="Sign out"
        variant="danger"
        loading={signOut.isPending}
        onPress={() => signOut.mutate()}
      />
    </Screen>
  );
}
