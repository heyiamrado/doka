import { Pressable, StyleSheet, View } from 'react-native';

import type { Candidate } from '@/features/gamification';
import { formatDistance } from '@/lib/units';
import { PlaceBackdrop } from '@/screens/place/hero';
import { categories } from '@/screens/stop/category';
import { Text, radius, space } from '@/ui';

export const featuredWidth = 220;

const pad = (value: number) => String(value).padStart(2, '0');

type Props = {
  candidate: Candidate;
  index: number;
  count: number;
  onOpen: () => void;
};

export function FeaturedCard({ candidate, index, count, onOpen }: Props) {
  const { place, distance } = candidate;
  const detail = [
    categories[place.category].label,
    distance !== undefined ? formatDistance(distance) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${place.name}. ${detail}. Opens details.`}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <PlaceBackdrop place={place} />
      <Text variant="caption" style={styles.index}>
        {pad(index + 1)} / {pad(count)}
      </Text>
      <View style={styles.body}>
        <Text variant="headline" numberOfLines={2} style={styles.name}>
          {place.name}
        </Text>
        <Text variant="caption" numberOfLines={1} style={styles.detail}>
          {detail}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: featuredWidth,
    height: 260,
    justifyContent: 'space-between',
    padding: space.md,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  index: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '600',
    letterSpacing: 1.5,
    fontVariant: ['tabular-nums'],
  },
  body: {
    gap: 2,
  },
  name: {
    color: '#ffffff',
  },
  detail: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
