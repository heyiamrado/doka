import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { expenseCategories, type ExpenseCategory } from '@/features/money';
import { formatMoney } from '@/domain/money';
import { Card, MoneyInput, MoneyText, Text, space, useTheme } from '@/ui';

import { CategoryChips, categoryLabels } from './category-chips';
import { CategoryIcon } from './category-icon';

const samples: [currency: string, amount: number][] = [
  ['JPY', 123456],
  ['USD', 123456],
  ['KHR', 40000],
  ['EUR', 4250],
];

export function MoneyGallery() {
  const { colors } = useTheme();
  const [amount, setAmount] = useState(4200);
  const [currency, setCurrency] = useState('JPY');
  const [category, setCategory] = useState<ExpenseCategory>('food');

  return (
    <>
      <Card>
        {samples.map(([code, value]) => (
          <View key={code} style={styles.row}>
            <Text variant="caption" tone="muted" style={styles.code}>
              {code}
            </Text>
            <View style={styles.cells}>
              <MoneyText amount={value} currency={code} variant="headline" />
              <MoneyText amount={value * 1000} currency={code} compact variant="callout" tone="muted" />
              <MoneyText amount={value} currency={code} signed variant="callout" />
              <MoneyText amount={-value} currency={code} signed variant="callout" />
            </View>
          </View>
        ))}
      </Card>
      <MoneyInput
        label="Amount"
        value={amount}
        currency={currency}
        onChange={setAmount}
        onCurrencyChange={setCurrency}
      />
      <Text variant="caption" tone="muted">
        Stored as {amount} minor units · {formatMoney(amount, currency)}
      </Text>
      <CategoryChips value={category} onChange={setCategory} />
      <View style={styles.icons}>
        {expenseCategories.map((item) => (
          <View key={item} style={styles.icon}>
            <CategoryIcon category={item} color={colors.text} fill={colors.sky} size={36} />
            <Text variant="caption" tone="muted">
              {categoryLabels[item]}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.sm,
  },
  code: {
    width: 32,
  },
  cells: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: space.md,
  },
  icons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  icon: {
    alignItems: 'center',
    gap: space.xs,
  },
});
