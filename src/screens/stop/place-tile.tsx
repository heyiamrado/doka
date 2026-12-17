import { StyleSheet, View } from 'react-native';

import type { PlaceCategory } from '@/features/planning';
import { radius } from '@/ui';

import { categories } from './category';
import { PlaceIcon } from './place-icon';

export function PlaceTile({ category, size = 44 }: { category: PlaceCategory; size?: number }) {
  const { tint } = categories[category];
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: `${tint}1F` }]}>
      <PlaceIcon category={category} size={size * 0.5} color={tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.sm,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
