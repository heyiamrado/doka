import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { badgeInfo, type Badge } from '@/features/gamification';
import { badgeLook } from '@/screens/badges/look';
import { Card, Medal, Text, space } from '@/ui';

export function BadgeStrip({ badges }: { badges: Badge[] }) {
  return (
    <Card>
      <Text variant="headline">Badges on this trip</Text>
      {badges.length === 0 ? (
        <Text variant="callout" tone="muted">
          None yet. Check in 5 times in one day to earn Day explorer.
        </Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {badges.map((badge) => (
            <Pressable
              key={badge.id}
              accessibilityRole="button"
              accessibilityLabel={`${badgeInfo[badge.key].title} badge`}
              onPress={() => router.push({ pathname: '/badge/[key]', params: { key: badge.key } })}
              style={styles.item}
            >
              <Medal icon={badgeLook[badge.key].icon} color={badgeLook[badge.key].color} size={56} />
              <Text variant="caption" numberOfLines={1}>
                {badgeInfo[badge.key].title}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  strip: {
    gap: space.lg,
  },
  item: {
    alignItems: 'center',
    gap: space.xs,
    width: 76,
  },
});
