import { Pressable, StyleSheet, View } from 'react-native';

import type { Candidate } from '@/features/gamification';
import { formatDistance } from '@/lib/units';
import { PlaceBackdrop } from '@/screens/place/hero';
import { categories } from '@/screens/stop/category';
import { Text, gold, radius, shadow, space } from '@/ui';

export const featuredWidth = 180;

export function FeaturedCard({ candidate, onOpen }: { candidate: Candidate; onOpen: () => void }) {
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
      accessibilityLabel={`Featured: ${place.name}. ${detail}. Opens details.`}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <PlaceBackdrop place={place} />
      <View style={styles.chip}>
        <Text variant="caption" style={styles.chipText}>
          ★ Featured
        </Text>
      </View>
      <View style={styles.body}>
        <Text variant="callout" numberOfLines={2} style={styles.name}>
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
    height: 200,
    justifyContent: 'space-between',
    padding: space.sm,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: gold.base,
    overflow: 'hidden',
    backgroundColor: gold.black,
    boxShadow: shadow.raised,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  chipText: {
    color: gold.light,
    fontWeight: '700',
  },
  body: {
    gap: 2,
  },
  name: {
    color: '#ffffff',
    fontWeight: '700',
  },
  detail: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
