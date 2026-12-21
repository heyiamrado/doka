import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useSession } from '@/features/auth';
import {
  cleanCode,
  codeLength,
  showCode,
  useJoinTrip,
  useTripByCode,
  type Invite,
} from '@/features/planning';
import { formatRange } from '@/lib/dates';
import { AvatarStack, Button, Card, Doka, Screen, Skeleton, Text, TextField, space } from '@/ui';

import { Stamp } from './trips/stamp';

function Preview({ invite: { trip, members }, code }: { invite: Invite; code: string }) {
  const session = useSession().data;
  const join = useJoinTrip();
  const isMember = members.some((member) => member.userId === session?.userId);
  const open = () => router.replace(`/trip/${trip.id}/plan`);

  return (
    <Animated.View entering={FadeIn.duration(200)}>
      <Card>
        <View style={styles.trip}>
          <Stamp id={trip.id} destination={trip.destination} />
          <View style={styles.tripText}>
            <Text variant="headline" numberOfLines={2}>
              {trip.name}
            </Text>
            <Text variant="callout" tone="muted">
              {trip.destination}
            </Text>
            <Text variant="caption" tone="muted">
              {formatRange(trip.startDate, trip.endDate)}
            </Text>
          </View>
        </View>
        {members.length > 0 ? (
          <View style={styles.members}>
            <AvatarStack people={members} size={28} />
            <Text variant="callout" tone="muted">
              {members.length} {members.length === 1 ? 'traveler' : 'travelers'}
            </Text>
          </View>
        ) : null}
        {!session ? (
          <Button title="Sign in to join" onPress={() => router.push('/welcome')} />
        ) : isMember ? (
          <Button title="You’re in · Open trip" variant="secondary" onPress={open} />
        ) : (
          <Button
            title="Join trip"
            loading={join.isPending}
            onPress={() => join.mutate(code, { onSuccess: open })}
          />
        )}
      </Card>
    </Animated.View>
  );
}

export function Join({ code: initial = '' }: { code?: string }) {
  const [code, setCode] = useState(cleanCode(initial));
  const found = useTripByCode(code);
  const paste = async () => setCode(cleanCode(await Clipboard.getStringAsync()));

  return (
    <Screen>
      <View style={styles.hero}>
        <Doka pose={found.data ? 'cheer' : 'hello'} size={120} />
        <Text variant="title">Join a trip</Text>
        <Text variant="callout" tone="muted" style={styles.center}>
          Enter the 10-character code a friend shared with you.
        </Text>
      </View>
      <View style={styles.input}>
        <View style={styles.field}>
          <TextField
            label="Invite code"
            icon={{ ios: 'ticket', android: 'confirmation_number' }}
            value={showCode(code)}
            onChangeText={(text) => setCode(cleanCode(text))}
            placeholder="KX7P2-MQ9RT"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={codeLength + 1}
          />
        </View>
        <Button title="Paste" variant="secondary" onPress={paste} style={styles.paste} />
      </View>
      <Button title="Scan QR code" variant="secondary" onPress={() => router.push('/join/scan')} />
      {found.isFetching ? <Skeleton height={160} /> : null}
      {found.isSuccess && found.data ? <Preview invite={found.data} code={code} /> : null}
      {found.isSuccess && !found.data && !found.isFetching ? (
        <Text tone="danger" style={styles.center}>
          No trip uses this code. Check it with your friend.
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.xs,
  },
  center: {
    textAlign: 'center',
  },
  input: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.sm,
  },
  field: {
    flex: 1,
  },
  paste: {
    minHeight: 54,
  },
  trip: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
  },
  tripText: {
    flex: 1,
    gap: 2,
  },
  members: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
});
