import { format } from 'date-fns';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import {
  useProfile,
  useSetAvatar,
  useUpdateProfile,
  useUsernameCheck,
  usernameSchema,
} from '@/features/auth';
import { AppError } from '@/lib/app-error';
import { pickAvatar } from '@/lib/media';
import { AuthScreen } from '@/screens/auth/layout';
import { InkStamp } from '@/screens/trips/ink-stamp';
import { Button, Icon, Text, TextField, radius, space, toast, useTheme } from '@/ui';

import { Photo } from './photo';

const suggest = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 20);

const issuedRed = '#D93A3A';
const stampDelay = 900;

export function Setup() {
  const { colors } = useTheme();
  const profile = useProfile().data;
  const save = useUpdateProfile();
  const upload = useSetAvatar();
  const [username, setUsername] = useState(() => suggest(profile?.name ?? ''));
  const [isIssued, setIsIssued] = useState(false);
  const rule = usernameSchema.safeParse(username);
  const check = useUsernameCheck(rule.success ? username : '');
  const isChecking = rule.success && (check.isSettling || check.isFetching);
  const isFree = rule.success && !isChecking && check.data?.available === true;

  const problem = !username
    ? undefined
    : !rule.success
      ? rule.error.issues[0]?.message
      : !isChecking && check.data && !check.data.available
        ? check.data.reason
        : save.error instanceof AppError
          ? save.error.message
          : undefined;

  const choosePhoto = async () => {
    const uri = await pickAvatar();
    if (!uri) return;
    upload.mutate(uri, {
      onError: (error) =>
        toast(error instanceof AppError ? error.message : "Couldn't upload the photo. Try again."),
    });
  };

  const issue = () => {
    if (!isFree || isIssued) return;
    setIsIssued(true);
    setTimeout(() => save.mutate({ username }, { onError: () => setIsIssued(false) }), stampDelay);
  };

  return (
    <AuthScreen
      canGoBack={false}
      title="Make it yours"
      subtitle="Pick the name your travel buddies will find you by."
      mascot={
        <View style={styles.hero}>
          <Photo photo={profile?.avatarUrl} isBusy={upload.isPending} onPress={choosePhoto} />
          {isIssued ? (
            <Animated.View entering={ZoomIn.duration(260)} style={styles.stamp} pointerEvents="none">
              <InkStamp
                top="ISSUED"
                bottom={format(new Date(), 'dd MMM yy').toUpperCase()}
                color={issuedRed}
                tilt={-16}
                size={104}
              />
            </Animated.View>
          ) : null}
        </View>
      }
      footer={
        <View style={styles.footer}>
          <Button
            title={isIssued ? 'Stamping…' : 'Issue my passport'}
            size="lg"
            disabled={!isFree}
            loading={save.isPending}
            onPress={issue}
          />
          <Text variant="caption" tone="muted" style={styles.note}>
            You can change your photo any time on Profile.
          </Text>
        </View>
      }
    >
      <TextField
        label="Username"
        icon={{ ios: 'at', android: 'alternate_email' }}
        value={username}
        onChangeText={(text) => setUsername(text.replace(/\s/g, '').toLowerCase())}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        textContentType="username"
        maxLength={20}
        error={problem}
        hint={isChecking ? 'Checking…' : 'Letters, numbers, dot and underscore.'}
        returnKeyType="done"
        onSubmitEditing={issue}
      />
      {isFree ? (
        <View style={[styles.free, { backgroundColor: colors.primarySoft }]}>
          <Icon name={{ ios: 'checkmark.seal.fill', android: 'verified' }} size={20} color={colors.primary} />
          <Text variant="callout" style={styles.grow}>
            <Text variant="callout" style={styles.bold}>
              @{rule.data}
            </Text>{' '}
            is free. It’s yours if you want it.
          </Text>
        </View>
      ) : null}
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignSelf: 'stretch',
  },
  stamp: {
    position: 'absolute',
    right: '8%',
    top: space.xxl,
  },
  footer: {
    gap: space.sm,
  },
  note: {
    textAlign: 'center',
  },
  free: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  grow: {
    flex: 1,
  },
  bold: {
    fontWeight: '700',
  },
});
