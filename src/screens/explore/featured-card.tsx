import { Pressable, StyleSheet, View } from 'react-native';

import type { Candidate } from '@/features/gamification';
import { formatDistance } from '@/lib/units';
import { PlaceBackdrop } from '@/screens/place/hero';
import { categories } from '@/screens/stop/category';
import { PlaceIcon } from '@/screens/stop/place-icon';
import { colorFor } from '@/screens/trips/stamp';
import { Text, radius, space } from '@/ui';

export const featuredWidth = 196;

type Props = {
  candidate: Candidate;
  index: number;
  onOpen: () => void;
};

export function FeaturedCard({ candidate, index, onOpen }: Props) {
  const { place, distance } = candidate;
  const accent = colorFor(place.id);
  const detail = [
    categories[place.category].label,
    distance !== undefined ? formatDistance(distance) : undefined,
  ]
    .filter(Boolean)
    .join(' · ')
    .toUpperCase();
  const tilt = index % 2 === 0 ? '-1.5deg' : '1.5deg';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${place.name}. ${detail}. Opens details.`}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, { transform: [{ rotate: tilt }, { scale: pressed ? 0.97 : 1 }] }]}
    >
      <View style={styles.photo}>
        <PlaceBackdrop place={place} />
        <View style={[styles.stamp, { borderColor: accent }]}>
          <PlaceIcon category={place.category} color={accent} size={18} />
        </View>
      </View>
      <View style={styles.caption}>
        <Text variant="headline" numberOfLines={1} style={styles.name}>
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
    padding: space.sm,
    paddingBottom: space.md,
    gap: space.sm,
    backgroundColor: '#FFFDF8',
    borderRadius: radius.sm,
    borderCurve: 'continuous',
    boxShadow: '0 6px 16px rgba(15, 27, 61, 0.16)',
  },
  photo: {
    height: 168,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  stamp: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDF8',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 2,
  },
  caption: {
    gap: 2,
    paddingHorizontal: 2,
  },
  name: {
    color: '#0F1B3D',
  },
  detail: {
    color: '#5B6B8C',
    letterSpacing: 1,
    fontSize: 11,
  },
});
