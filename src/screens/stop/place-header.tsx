import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Place } from '@/features/planning';
import { Text, space } from '@/ui';

import { categories } from './category';

export function PlaceHeader({ place, action }: { place: Place; action?: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text variant="title" numberOfLines={2} accessibilityRole="header">
          {place.name}
        </Text>
        <Text variant="callout" tone="muted">
          {categories[place.category].label} · {place.city}
        </Text>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  text: {
    flex: 1,
    gap: space.xs,
  },
});
