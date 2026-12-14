import { StyleSheet, View } from 'react-native';

import type { PlaceCategory } from '@/features/planning';
import { radius, useTheme } from '@/ui';

import { PlaceIcon } from './place-icon';

export function PlaceTile({ category, size = 44 }: { category: PlaceCategory; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: colors.primarySoft }]}>
      <PlaceIcon category={category} size={size * 0.55} color={colors.primary} />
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
