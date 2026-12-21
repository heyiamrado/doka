import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useBalances, useExpenses, useShares, useTransfers } from '@/features/money';
import { useCanEdit, useMembers, useMyMember, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import type { Expense } from '@/features/money';
import { dayTitle } from '@/lib/dates';
import {
  Avatar,
  Button,
  Card,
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

type Row =
  | { kind: 'day'; date: string; total: number }
  | { kind: 'expense'; expense: Expense; isFirst: boolean; isLast: boolean };

const rowsOf = (expenses: Expense[]) => {
  const days = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const date = expense.spentAt.slice(0, 10);
    days.set(date, [...(days.get(date) ?? []), expense]);
  }
  return [...days].flatMap(([date, list]): Row[] => [
    { kind: 'day', date, total: list.reduce((sum, expense) => sum + expense.baseAmount, 0) },
    ...list.map((expense, index) => ({
      kind: 'expense' as const,
      expense,
      isFirst: index === 0,
      isLast: index === list.length - 1,
    })),
  ]);
};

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
  const { colors } = useTheme();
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
      ? { label: 'You are owed', tone: 'success' as const }
      : mine < 0
        ? { label: 'You owe', tone: 'danger' as const }
        : { label: "You're all square", tone: 'muted' as const };

  return (
    <View style={styles.screen}>
      <FlashList
        data={rowsOf(expenses.data)}
        keyExtractor={(row) => (row.kind === 'day' ? row.date : row.expense.id)}
        getItemType={(row) => row.kind}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Card style={styles.summary}>
              <View style={styles.summaryText}>
                <Text variant="callout" tone="muted">
                  {summary.label}
                </Text>
                {mine === 0 ? null : (
                  <MoneyText
                    amount={Math.abs(mine)}
                    currency={currency}
                    variant="display"
                    tone={summary.tone}
                  />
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
          </View>
        }
        renderItem={({ item }) =>
          item.kind === 'day' ? (
            <View style={styles.dayHeader}>
              <Text variant="headline" style={styles.grow}>
                {dayTitle(item.date)}
              </Text>
              <MoneyText amount={item.total} currency={currency} variant="callout" tone="muted" />
            </View>
          ) : (
            <View
              style={[
                styles.row,
                { backgroundColor: colors.surface, borderColor: colors.border },
                item.isFirst && styles.first,
                item.isLast && styles.last,
              ]}
            >
              <ExpenseRow
                expense={item.expense}
                tripCurrency={currency}
                payer={item.expense.paidBy === me?.id ? 'You' : (names.get(item.expense.paidBy) ?? 'Someone')}
                people={people.get(item.expense.id) ?? 0}
                onPress={() =>
                  router.push({
                    pathname: '/trip/[tripId]/expense/[expenseId]',
                    params: { tripId, expenseId: item.expense.id },
                  })
                }
              />
            </View>
          )
        }
      />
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
  },
  header: {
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
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: space.xs,
    paddingTop: space.lg,
    paddingBottom: space.sm,
  },
  row: {
    paddingHorizontal: space.sm,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  first: {
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  last: {
    paddingBottom: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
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
