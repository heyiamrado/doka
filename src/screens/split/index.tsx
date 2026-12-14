import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useBalances, useExpenses, useShares, useTransfers } from '@/features/money';
import { useCanEdit, useMembers, useMyMember, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { dayTitle } from '@/lib/dates';
import {
  Avatar,
  Button,
  Card,
  Doka,
  EmptyState,
  MoneyText,
  Skeleton,
  Text,
  radius,
  shadow,
  space,
  useTheme,
} from '@/ui';

import { ExpenseRow } from './expense-row';

function Loading() {
  return (
    <View style={styles.content}>
      <Skeleton height={140} />
      <Skeleton height={160} />
      <Skeleton height={64} />
      <Skeleton height={64} />
    </View>
  );
}

function AddButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add expense"
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        { backgroundColor: colors.primary, boxShadow: shadow.sheet, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Text variant="headline" tone="onPrimary">
        + Expense
      </Text>
    </Pressable>
  );
}

export function Split({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const expenses = useExpenses(tripId);
  const shares = useShares(tripId);
  const balances = useBalances(tripId);
  const transfers = useTransfers(tripId);
  const canEdit = useCanEdit(tripId);
  const queries = [members, expenses, shares, balances, transfers];

  if (queries.some((query) => query.isError)) {
    return (
      <EmptyState title="Couldn't load the money" message="Check your connection and try again." pose="oops">
        <Button title="Try again" onPress={() => queries.forEach((query) => query.refetch())} />
      </EmptyState>
    );
  }
  if (!trip.data || !members.data || !expenses.data || !shares.data || !balances.data || !transfers.data) {
    return <Loading />;
  }

  const currency = trip.data.currency;
  const names = new Map(members.data.map((member) => [member.id, member.name]));
  const people = new Map<string, number>();
  for (const share of shares.data) people.set(share.expenseId, (people.get(share.expenseId) ?? 0) + 1);
  const mine = balances.data.find((item) => item.memberId === me?.id)?.balance ?? 0;
  const total = expenses.data.reduce((sum, expense) => sum + expense.baseAmount, 0);
  const addExpense = () => router.push({ pathname: '/trip/[tripId]/expense/new', params: { tripId } });
  const days = new Map<string, typeof expenses.data>();
  for (const expense of expenses.data) {
    const date = expense.spentAt.slice(0, 10);
    days.set(date, [...(days.get(date) ?? []), expense]);
  }

  if (expenses.data.length === 0) {
    return (
      <EmptyState
        title="No spending yet"
        message={canEdit ? 'Log the first expense and Doka will keep the group even.' : 'Nothing logged yet.'}
        pose="explore"
      >
        {canEdit ? <Button title="Add expense" onPress={addExpense} /> : null}
      </EmptyState>
    );
  }

  const summary =
    mine > 0
      ? { label: 'You are owed', tone: 'success' as const, pose: 'cheer' as const }
      : mine < 0
        ? { label: 'You owe', tone: 'danger' as const, pose: 'shy' as const }
        : { label: "You're all square", tone: 'muted' as const, pose: 'hello' as const };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.summary}>
          <View style={styles.summaryText}>
            <Text variant="callout" tone="muted">
              {summary.label}
            </Text>
            {mine === 0 ? null : (
              <MoneyText amount={Math.abs(mine)} currency={currency} variant="display" tone={summary.tone} />
            )}
            <Text variant="caption" tone="muted">
              Group spent {formatMoney(total, currency)} · {expenses.data.length} expenses
            </Text>
            {transfers.data.length > 0 ? (
              <Button
                title="Settle up"
                variant="secondary"
                size="sm"
                style={styles.settle}
                onPress={() => router.push({ pathname: '/trip/[tripId]/settle', params: { tripId } })}
              />
            ) : null}
          </View>
          <Doka pose={summary.pose} size={92} />
        </Card>

        <Card>
          <Text variant="headline">Balances</Text>
          {balances.data.map((item) => {
            const name = names.get(item.memberId) ?? 'Someone';
            return (
              <View key={item.memberId} style={styles.balance}>
                <Avatar name={name} size={36} />
                <Text variant="body" style={styles.grow} numberOfLines={1}>
                  {item.memberId === me?.id ? `${name} (you)` : name}
                </Text>
                <MoneyText amount={item.balance} currency={currency} signed variant="headline" />
              </View>
            );
          })}
        </Card>

        {[...days].map(([date, list]) => (
          <View key={date} style={styles.day}>
            <View style={styles.dayHeader}>
              <Text variant="headline" style={styles.grow}>
                {dayTitle(date)}
              </Text>
              <MoneyText
                amount={list.reduce((sum, expense) => sum + expense.baseAmount, 0)}
                currency={currency}
                variant="callout"
                tone="muted"
              />
            </View>
            <Card style={styles.feed}>
              {list.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  tripCurrency={currency}
                  payer={expense.paidBy === me?.id ? 'You' : (names.get(expense.paidBy) ?? 'Someone')}
                  people={people.get(expense.id) ?? 0}
                  onPress={() =>
                    router.push({
                      pathname: '/trip/[tripId]/expense/[expenseId]',
                      params: { tripId, expenseId: expense.id },
                    })
                  }
                />
              ))}
            </Card>
          </View>
        ))}
      </ScrollView>
      {canEdit ? <AddButton onPress={addExpense} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: space.lg,
    paddingBottom: 120,
    gap: space.lg,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryText: {
    flex: 1,
    gap: space.xs,
  },
  settle: {
    alignSelf: 'flex-start',
    marginTop: space.sm,
  },
  balance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  day: {
    gap: space.sm,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: space.xs,
  },
  feed: {
    padding: space.sm,
    gap: 0,
  },
  fab: {
    position: 'absolute',
    right: space.lg,
    bottom: space.xl,
    height: 52,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
});
