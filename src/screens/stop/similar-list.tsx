import { getDistance } from 'geolib';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Place } from '@/features/planning';
import { formatDistance } from '@/lib/units';
import { Icon, radius, space, Text, useTheme } from '@/ui';

import { categories } from './category';
import { PlaceTile } from './place-tile';

type Props = {
  places: Place[];
  from: { lat: number; lng: number };
  onUse: (place: Place) => void;
};

export function SimilarList({ places, from, onUse }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: colors.primarySoft }]}>
      <Text variant="headline">Already in DokaTrip?</Text>
      <Text variant="caption" tone="muted">
        {places.length === 1 ? 'This place is' : 'These places are'} right here. Tap yours to use it, or add
        yours if it’s a different place.
      </Text>
      {places.map((place) => (
        <Pressable
          key={place.id}
          accessibilityRole="button"
          accessibilityLabel={`Use ${place.name}`}
          onPress={() => onUse(place)}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <PlaceTile category={place.category} size={36} />
          <View style={styles.grow}>
            <Text variant="callout" numberOfLines={1}>
              {place.name}
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {categories[place.category].label} · {formatDistance(getDistance(from, place))} away
            </Text>
          </View>
          <Text variant="callout" tone="primary">
            Use
          </Text>
          <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} size={16} color={colors.primary} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    borderRadius: radius.sm,
    borderCurve: 'continuous',
  },
  grow: {
    flex: 1,
  },
});
