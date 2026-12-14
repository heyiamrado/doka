import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { expenseCategories, type ExpenseCategory } from '@/features/money';
import { Text, radius, space, touch, useTheme } from '@/ui';

import { CategoryIcon } from './category-icon';

export const categoryLabels: Record<ExpenseCategory, string> = {
  food: 'Food',
  transport: 'Transport',
  stay: 'Stay',
  tickets: 'Tickets',
  shopping: 'Shopping',
  other: 'Other',
};

type Props = {
  value?: ExpenseCategory;
  onChange: (category: ExpenseCategory) => void;
};

export function CategoryChips({ value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {expenseCategories.map((category) => {
        const isActive = category === value;
        return (
          <Pressable
            key={category}
            accessibilityRole="radio"
            accessibilityState={{ checked: isActive }}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(category);
            }}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: isActive ? colors.primary : colors.fill, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <CategoryIcon
              category={category}
              color={isActive ? colors.onPrimary : colors.text}
              fill={isActive ? colors.sky : 'none'}
              size={22}
            />
            <Text variant="callout" tone={isActive ? 'onPrimary' : 'default'} style={styles.label}>
              {categoryLabels[category]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  chip: {
    minHeight: touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
  },
  label: {
    fontWeight: '600',
  },
});
