import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Place } from '@/features/planning';
import { Text, space } from '@/ui';

import { categories } from './category';
import { DistanceTag, useDistanceFrom } from './distance-tag';

export function PlaceHeader({ place, action }: { place: Place; action?: ReactNode }) {
  const distanceTo = useDistanceFrom();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text variant="title" numberOfLines={2} accessibilityRole="header">
          {place.name}
        </Text>
        <View style={styles.line}>
          <Text variant="callout" tone="muted" numberOfLines={1} style={styles.shrink}>
            {categories[place.category].label}
            {place.city ? ` · ${place.city}` : ''}
          </Text>
          <DistanceTag metres={distanceTo(place)} />
        </View>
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
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  shrink: {
    flexShrink: 1,
  },
});
