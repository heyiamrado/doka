import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  expenseCategories,
  useBudgets,
  useSaveBudget,
  type BudgetCategory,
  type ExpenseCategory,
} from '@/features/money';
import { useTrip, type Trip } from '@/features/planning';
import { formatMoney, moneyText, parseMoney } from '@/domain/money';
import { useAlertSettings } from '@/lib/alert-settings';
import { askNotifications } from '@/lib/notifications';
import { categoryLabels } from '@/screens/money/category-chips';
import { CategoryTile } from '@/screens/money/category-tile';
import { Button, Card, MoneyInput, Screen, Skeleton, Text, TextField, space, toast } from '@/ui';

type Row = { limit: string; extra: string };

const text = (value: number | undefined, currency: string) => (value ? moneyText(value, currency) : '');

function Form({ trip, budgets }: { trip: Trip; budgets: BudgetCategory[] }) {
  const save = useSaveBudget(trip.id);
  const currency = trip.currency;
  const [total, setTotal] = useState(trip.budget ?? 0);
  const [rows, setRows] = useState<Record<ExpenseCategory, Row>>(
    Object.fromEntries(
      expenseCategories.map((category) => {
        const budget = budgets.find((item) => item.category === category);
        return [category, { limit: text(budget?.limit, currency), extra: text(budget?.extra, currency) }];
      }),
    ) as Record<ExpenseCategory, Row>,
  );
  const read = (value: string) => (value.trim() === '' ? 0 : parseMoney(value, currency));
  const isValid = expenseCategories.every(
    (category) => read(rows[category].limit) !== undefined && read(rows[category].extra) !== undefined,
  );
  const allocated = expenseCategories.reduce((sum, category) => sum + (read(rows[category].limit) ?? 0), 0);
  const left = total - allocated;

  const submit = () =>
    save.mutate(
      {
        total: total || undefined,
        rows: expenseCategories.map((category) => ({
          category,
          limit: read(rows[category].limit) || undefined,
          extra: read(rows[category].extra) ?? 0,
        })),
      },
      {
        onSuccess: () => {
          router.back();
          toast('Budget saved');
          if (useAlertSettings.getState().budget) askNotifications().catch(() => undefined);
        },
        onError: () => toast("Couldn't save the budget.", { isError: true }),
      },
    );

  return (
    <Screen>
      <MoneyInput label="Trip total" value={total} currency={currency} onChange={setTotal} />
      <Text variant="callout" tone={total > 0 && left < 0 ? 'warning' : 'muted'}>
        {total === 0
          ? 'No total: the plan is the budget.'
          : left >= 0
            ? `${formatMoney(left, currency)} not given to a category`
            : `Category limits are ${formatMoney(-left, currency)} over the total`}
      </Text>
      <Card>
        <Text variant="headline">Per category</Text>
        <Text variant="caption" tone="muted">
          Limit caps a category. Planned adds costs that are not stops, like the hotel.
        </Text>
        {expenseCategories.map((category) => (
          <View key={category} style={styles.row}>
            <View style={styles.name}>
              <CategoryTile category={category} size={36} />
              <Text variant="headline">{categoryLabels[category]}</Text>
            </View>
            <View style={styles.fields}>
              <View style={styles.grow}>
                <TextField
                  label="Limit"
                  keyboardType="decimal-pad"
                  placeholder="None"
                  value={rows[category].limit}
                  onChangeText={(value) =>
                    setRows({ ...rows, [category]: { ...rows[category], limit: value } })
                  }
                  error={read(rows[category].limit) === undefined ? 'Numbers only' : undefined}
                />
              </View>
              <View style={styles.grow}>
                <TextField
                  label="Planned"
                  keyboardType="decimal-pad"
                  placeholder="0"
                  value={rows[category].extra}
                  onChangeText={(value) =>
                    setRows({ ...rows, [category]: { ...rows[category], extra: value } })
                  }
                  error={read(rows[category].extra) === undefined ? 'Numbers only' : undefined}
                />
              </View>
            </View>
          </View>
        ))}
      </Card>
      <Button title="Save budget" disabled={!isValid} loading={save.isPending} onPress={submit} />
    </Screen>
  );
}

export function EditBudget({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId);
  const budgets = useBudgets(tripId);
  if (!trip.data || !budgets.data) {
    return (
      <Screen>
        <Skeleton height={110} />
        <Skeleton height={320} />
      </Screen>
    );
  }
  return <Form trip={trip.data} budgets={budgets.data} />;
}

const styles = StyleSheet.create({
  row: {
    gap: space.sm,
  },
  name: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  fields: {
    flexDirection: 'row',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
});
