import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Place } from '@/features/planning';
import { Card, Text, space } from '@/ui';

import { categories } from './category';
import { PlaceTile } from './place-tile';

export function PlaceHeader({ place, action }: { place: Place; action?: ReactNode }) {
  return (
    <Card style={styles.card}>
      <PlaceTile category={place.category} size={52} />
      <View style={styles.text}>
        <Text variant="title" numberOfLines={2}>
          {place.name}
        </Text>
        <Text variant="callout" tone="muted">
          {categories[place.category].label} · {place.city}
        </Text>
      </View>
      {action}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    gap: space.xs,
  },
});
