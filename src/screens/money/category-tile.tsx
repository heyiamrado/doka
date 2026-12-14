import { StyleSheet, View } from 'react-native';

import type { ExpenseCategory } from '@/features/money';
import { radius, useTheme } from '@/ui';

import { CategoryIcon } from './category-icon';

export function CategoryTile({ category, size = 44 }: { category: ExpenseCategory; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: colors.primarySoft }]}>
      <CategoryIcon category={category} color={colors.primary} fill={colors.sky} size={size * 0.55} />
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
