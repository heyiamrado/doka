import { StyleSheet, View } from 'react-native';

import type { PlaceCategory } from '@/features/planning';
import { Icon, radius, useTheme } from '@/ui';

import { categories } from './category';

export function PlaceTile({ category, size = 44 }: { category: PlaceCategory; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: colors.primarySoft }]}>
      <Icon name={categories[category].icon} size={size / 2} color={colors.primary} />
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
