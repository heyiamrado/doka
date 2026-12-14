import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useExpense, useRemoveExpense, useRestoreExpense, useShares } from '@/features/money';
import { useCanEdit, useMembers, useMyMember, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { CategoryTile } from '@/screens/money/category-tile';
import { categoryLabels } from '@/screens/money/category-chips';
import { methods } from './split-editor';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  MoneyText,
  Screen,
  Skeleton,
  Text,
  radius,
  space,
  toast,
} from '@/ui';

export function ExpenseDetail({ tripId, expenseId }: { tripId: string; expenseId: string }) {
  const trip = useTrip(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const expense = useExpense(tripId, expenseId);
  const shares = useShares(tripId);
  const canEdit = useCanEdit(tripId);
  const remove = useRemoveExpense(tripId);
  const restore = useRestoreExpense(tripId);

  if (expense.isSuccess && !expense.data) {
    return (
      <EmptyState title="This expense is gone" message="Someone may have deleted it." pose="oops">
        <Button title="Back" onPress={() => router.back()} />
      </EmptyState>
    );
  }
  if (!trip.data || !members.data || !shares.data || !expense.data) {
    return (
      <Screen>
        <Skeleton height={160} />
        <Skeleton height={180} />
      </Screen>
    );
  }

  const current = expense.data;
  const currency = trip.data.currency;
  const names = new Map(members.data.map((member) => [member.id, member.name]));
  const nameOf = (id: string) => (id === me?.id ? 'You' : (names.get(id) ?? 'Someone'));
  const parts = shares.data.filter((share) => share.expenseId === current.id);
  const method = methods.find((item) => item.value === current.splitMethod)?.label ?? 'Equal';
  const spent = new Date(current.spentAt);

  const removeExpense = () =>
    remove.mutate(current.id, {
      onSuccess: (removed) => {
        router.back();
        toast(`${current.title} deleted`, {
          action: { label: 'Undo', onPress: () => restore.mutate(removed) },
        });
      },
      onError: () => toast("Couldn't delete the expense.", { isError: true }),
    });

  return (
    <Screen>
      <Card style={styles.hero}>
        <CategoryTile category={current.category} size={56} />
        <Text variant="title" style={styles.center}>
          {current.title}
        </Text>
        <MoneyText amount={current.baseAmount} currency={currency} variant="display" />
        {current.currency !== currency ? (
          <Text variant="callout" tone="muted">
            {formatMoney(current.amount, current.currency)} at the demo rate
          </Text>
        ) : null}
        <Text variant="callout" tone="muted" style={styles.center}>
          {categoryLabels[current.category]} · {nameOf(current.paidBy)} paid ·{' '}
          {spent.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
        </Text>
      </Card>

      <Card>
        <Text variant="headline">Split · {method}</Text>
        {parts.map((share) => (
          <View key={share.id} style={styles.row}>
            <Avatar name={names.get(share.memberId) ?? '?'} size={36} />
            <Text style={styles.grow}>{nameOf(share.memberId)}</Text>
            <MoneyText amount={share.amount} currency={currency} variant="headline" />
          </View>
        ))}
      </Card>

      {current.receipt ? (
        <Card>
          <Text variant="headline">Receipt</Text>
          <Image
            source={current.receipt}
            style={styles.receipt}
            contentFit="cover"
            accessibilityLabel="Receipt photo"
          />
        </Card>
      ) : null}

      {canEdit ? (
        <View style={styles.actions}>
          <Button
            title="Edit"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: '/trip/[tripId]/expense/new',
                params: { tripId, expenseId: current.id },
              })
            }
          />
          <Button
            title="Delete expense"
            variant="danger"
            loading={remove.isPending}
            onPress={removeExpense}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
  },
  center: {
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  receipt: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
  },
  actions: {
    gap: space.sm,
  },
});
