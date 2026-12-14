import { Pressable, StyleSheet, View } from 'react-native';

import type { Expense } from '@/features/money';
import { formatMoney } from '@/domain/money';
import { CategoryTile } from '@/screens/money/category-tile';
import { MoneyText, Text, space, useTheme } from '@/ui';

type Props = {
  expense: Expense;
  tripCurrency: string;
  payer: string;
  people: number;
  onPress: () => void;
};

export function ExpenseRow({ expense, tripCurrency, payer, people, onPress }: Props) {
  const { colors } = useTheme();
  const isForeign = expense.currency !== tripCurrency;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? colors.fill : 'transparent' }]}
    >
      <CategoryTile category={expense.category} size={40} />
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={1}>
          {expense.title}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {payer} paid · {people === 1 ? 'for 1' : `split ${people} ways`}
        </Text>
      </View>
      <View style={styles.amounts}>
        <MoneyText amount={expense.baseAmount} currency={tripCurrency} variant="headline" />
        {isForeign ? (
          <Text variant="caption" tone="muted">
            {formatMoney(expense.amount, expense.currency)}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    borderRadius: 12,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  amounts: {
    alignItems: 'flex-end',
  },
});
