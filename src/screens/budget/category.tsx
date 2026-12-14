import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useBudget, useExpenses, useShares, type ExpenseCategory } from '@/features/money';
import { useMembers, useMyMember, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { categoryLabels } from '@/screens/money/category-chips';
import { CategoryTile } from '@/screens/money/category-tile';
import { ExpenseRow } from '@/screens/split/expense-row';
import { Card, EmptyState, ProgressBar, Screen, Skeleton, Text, space } from '@/ui';

import { StateBadge } from './state';

export function CategoryExpenses({ tripId, category }: { tripId: string; category: ExpenseCategory }) {
  const trip = useTrip(tripId);
  const budget = useBudget(tripId);
  const expenses = useExpenses(tripId);
  const shares = useShares(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const label = categoryLabels[category];
  const line = budget.data?.categories.find((item) => item.category === category);

  if (!trip.data || !line || !expenses.data || !shares.data || !members.data) {
    return (
      <Screen>
        <Stack.Screen options={{ title: label }} />
        <Skeleton height={120} />
        <Skeleton height={200} />
      </Screen>
    );
  }

  const currency = trip.data.currency;
  const names = new Map(members.data.map((member) => [member.id, member.name]));
  const list = expenses.data.filter((expense) => expense.category === category);
  const limit = line.limit ?? line.expected;

  return (
    <Screen>
      <Stack.Screen options={{ title: label }} />
      <Card>
        <View style={styles.head}>
          <CategoryTile category={category} size={48} />
          <View style={styles.grow}>
            <Text variant="title">{formatMoney(line.actual, currency)}</Text>
            <Text variant="callout" tone="muted">
              {limit
                ? `of ${formatMoney(limit, currency)}${line.limit === undefined ? ' planned' : ''}`
                : 'No limit or plan'}
            </Text>
          </View>
        </View>
        {limit ? <ProgressBar ratio={line.ratio} label={`${label} used`} /> : null}
        <StateBadge state={line.state} />
      </Card>
      {list.length === 0 ? (
        <EmptyState
          title={`No ${label.toLowerCase()} expenses yet`}
          message="They will show up here as you log them."
          pose="hello"
        />
      ) : (
        <Card style={styles.feed}>
          {list.map((expense) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              tripCurrency={currency}
              payer={expense.paidBy === me?.id ? 'You' : (names.get(expense.paidBy) ?? 'Someone')}
              people={shares.data.filter((share) => share.expenseId === expense.id).length}
              onPress={() =>
                router.push({
                  pathname: '/trip/[tripId]/expense/[expenseId]',
                  params: { tripId, expenseId: expense.id },
                })
              }
            />
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  feed: {
    padding: space.sm,
    gap: 0,
  },
});
