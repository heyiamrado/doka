import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { badgeInfo, useBadges, useSeeBadge, type BadgeKey } from '@/features/gamification';
import { useTrips } from '@/features/planning';
import { Button, Doka, Medal, Screen, Skeleton, Text, space } from '@/ui';

import { badgeLook } from './look';

export function BadgeSheet({ badgeKey }: { badgeKey: BadgeKey }) {
  const badges = useBadges();
  const trips = useTrips();
  const see = useSeeBadge();
  const badge = badges.data?.find((item) => item.key === badgeKey);
  const info = badgeInfo[badgeKey];
  const look = badgeLook[badgeKey];
  const trip = trips.data?.find((item) => item.id === badge?.tripId);
  const isNew = !!badge && (!badge.seenAt || see.variables === badge.id);

  useEffect(() => {
    if (!badge || badge.seenAt || !see.isIdle) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    see.mutate(badge.id);
  }, [badge, see]);

  if (badges.isPending) return <Skeleton height={240} />;

  return (
    <Screen>
      <View style={styles.hero}>
        {isNew ? <Doka pose="cheer" size={120} /> : null}
        <Text variant="caption" tone={badge ? 'primary' : 'muted'} style={styles.kicker}>
          {isNew ? 'NEW BADGE' : badge ? 'BADGE EARNED' : 'NOT EARNED YET'}
        </Text>
        <Animated.View entering={isNew ? ZoomIn.springify().damping(9) : undefined}>
          <Medal icon={look.icon} color={look.color} size={112} isLocked={!badge} />
        </Animated.View>
        <Text variant="title" style={styles.center}>
          {info.title}
        </Text>
        <Text variant="body" tone="muted" style={styles.center}>
          {info.criteria}
        </Text>
        {badge ? (
          <Text variant="callout" tone="muted" style={styles.center}>
            Earned {format(badge.earnedAt, 'MMM d, yyyy')}
            {trip ? ` on ${trip.name}` : ''}
          </Text>
        ) : null}
      </View>
      <Button title={isNew ? 'Yay!' : 'Done'} onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.md,
  },
  kicker: {
    letterSpacing: 1,
  },
  center: {
    textAlign: 'center',
  },
});
