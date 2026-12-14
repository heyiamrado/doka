import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { badgeInfo, badgeKeys, useBadges, useLifetime } from '@/features/gamification';
import { Card, Medal, ProgressBar, Skeleton, StatRow, Text, radius, space, useTheme } from '@/ui';

import { badgeLook } from './look';

export function Progress() {
  const { colors } = useTheme();
  const lifetime = useLifetime();
  const badges = useBadges();

  if (lifetime.isLoading || !badges.data) return <Skeleton height={220} />;

  const owned = new Set(badges.data.map((badge) => badge.key));
  const left = lifetime.to - lifetime.points;

  return (
    <>
      <Card>
        <View style={styles.level}>
          <View style={[styles.circle, { backgroundColor: colors.sun }]}>
            <Text variant="title" style={{ color: colors.text }}>
              {lifetime.level}
            </Text>
          </View>
          <View style={styles.grow}>
            <Text variant="headline">Level {lifetime.level}</Text>
            <Text variant="caption" tone="muted">
              {left} pts to level {lifetime.level + 1}
            </Text>
          </View>
        </View>
        <ProgressBar
          ratio={lifetime.ratio}
          steady
          label={`${lifetime.points} of ${lifetime.to} points to level ${lifetime.level + 1}`}
        />
        <StatRow
          items={[
            { label: 'Points', value: String(lifetime.points) },
            { label: 'Check-ins', value: String(lifetime.checkIns) },
            { label: 'Badges', value: `${owned.size}/${badgeKeys.length}` },
          ]}
        />
      </Card>
      <Card>
        <Text variant="headline">Badges</Text>
        <View style={styles.grid}>
          {badgeKeys.map((key) => {
            const isLocked = !owned.has(key);
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`${badgeInfo[key].title}, ${isLocked ? `locked. ${badgeInfo[key].criteria}` : 'earned'}`}
                onPress={() => router.push({ pathname: '/badge/[key]', params: { key } })}
                style={({ pressed }) => [styles.cell, { opacity: pressed ? 0.6 : 1 }]}
              >
                <Medal
                  icon={badgeLook[key].icon}
                  color={badgeLook[key].color}
                  size={56}
                  isLocked={isLocked}
                />
                <Text
                  variant="caption"
                  tone={isLocked ? 'muted' : 'default'}
                  numberOfLines={1}
                  style={styles.center}
                >
                  {badgeInfo[key].title}
                </Text>
                {isLocked ? (
                  <Text variant="caption" tone="muted" numberOfLines={3} style={[styles.center]}>
                    {badgeInfo[key].criteria}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  circle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: space.lg,
  },
  cell: {
    width: '25%',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: 2,
  },
  center: {
    textAlign: 'center',
  },
});
