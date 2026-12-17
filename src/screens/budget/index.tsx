import { differenceInCalendarDays } from 'date-fns';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useBudget, type BudgetLine } from '@/features/money';
import { useCanEdit, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { toDate } from '@/lib/dates';
import { categoryLabels } from '@/screens/money/category-chips';
import { Button, EmptyState, ProgressBar, Skeleton, Text, radius, space, useTheme } from '@/ui';

import { CategoryRing } from './category-ring';
import { DayBars } from './day-bars';

function Loading() {
  return (
    <View style={styles.content}>
      <Skeleton height={160} />
      <Skeleton height={260} />
    </View>
  );
}

function daysLeft(startDate: string, endDate: string) {
  const today = new Date();
  if (differenceInCalendarDays(toDate(startDate), today) > 0) return 0;
  return Math.max(0, differenceInCalendarDays(toDate(endDate), today) + 1);
}

const isUsed = (item: BudgetLine) => item.actual > 0 || (item.limit ?? item.expected) > 0;

export function Budget({ tripId }: { tripId: string }) {
  const { colors } = useTheme();
  const trip = useTrip(tripId);
  const budget = useBudget(tripId);
  const canEdit = useCanEdit(tripId);
  const total = budget.data?.total;

  if (budget.isError) {
    return (
      <EmptyState title="Couldn't load the budget" message="Check your connection and try again." pose="oops">
        <Button title="Try again" onPress={budget.refetch} />
      </EmptyState>
    );
  }
  if (!trip.data || !budget.data || !total) return <Loading />;

  const currency = trip.data.currency;
  const money = (amount: number) => formatMoney(amount, currency, { whole: true });
  const editBudget = () => router.push({ pathname: '/trip/[tripId]/budget-edit', params: { tripId } });
  const base = total.limit ?? total.expected;
  const left = base - total.actual;
  const days = daysLeft(trip.data.startDate, trip.data.endDate);
  const perDay = days > 0 && left > 0 ? Math.floor(left / days) : 0;
  const card = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }];

  if (total.state === 'none' && total.actual === 0) {
    return (
      <EmptyState
        title="No budget yet"
        message={
          canEdit
            ? 'Set a total, or add expected costs to stops, and Doka will keep score.'
            : 'No one has set a budget for this trip.'
        }
        pose="explore"
      >
        {canEdit ? <Button title="Set budget" onPress={editBudget} /> : null}
      </EmptyState>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={card}>
        <View style={styles.row}>
          <Text variant="callout" tone="muted" style={styles.grow}>
            {base > 0 ? (left >= 0 ? 'Left to spend' : 'Over budget') : 'Spent'}
          </Text>
          {canEdit ? (
            <Pressable accessibilityRole="button" onPress={editBudget} hitSlop={10}>
              <Text variant="callout" tone="primary" style={styles.link}>
                Edit
              </Text>
            </Pressable>
          ) : null}
        </View>
        <Text
          variant="display"
          tone={left < 0 ? 'danger' : 'default'}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.figure}
        >
          {base > 0 ? money(Math.abs(left)) : money(total.actual)}
        </Text>
        {base > 0 ? (
          <>
            <ProgressBar ratio={total.ratio} label={`Spent ${money(total.actual)} of ${money(base)}`} />
            <View style={styles.row}>
              <Text variant="caption" tone="muted" style={[styles.grow, styles.figure]}>
                {money(total.actual)} of {money(base)}
                {total.limit === undefined ? ' planned' : ''}
              </Text>
              {perDay > 0 ? (
                <Text variant="caption" tone="muted" style={styles.figure}>
                  {money(perDay)} a day · {days} {days === 1 ? 'day' : 'days'} left
                </Text>
              ) : null}
            </View>
          </>
        ) : null}
      </View>

      <View style={card}>
        <Text variant="headline">Categories</Text>
        {budget.data.categories.filter(isUsed).map((item) => {
          const limit = item.limit ?? item.expected;
          const isOver = limit > 0 && item.actual > limit;
          const note =
            limit === 0
              ? 'Not planned'
              : isOver
                ? `${money(item.actual - limit)} over`
                : `${Math.round((item.actual / limit) * 100)}% used`;
          return (
            <Pressable
              key={item.category}
              accessibilityRole="button"
              accessibilityLabel={`${categoryLabels[item.category]}, ${money(item.actual)} spent${limit ? ` of ${money(limit)}` : ''}${isOver ? ', over budget' : ''}`}
              onPress={() =>
                router.push({
                  pathname: '/trip/[tripId]/category/[category]',
                  params: { tripId, category: item.category },
                })
              }
              style={({ pressed }) => [styles.category, { opacity: pressed ? 0.6 : 1 }]}
            >
              <CategoryRing
                category={item.category}
                ratio={item.ratio}
                state={limit > 0 ? item.state : 'none'}
              />
              <View style={styles.grow}>
                <Text variant="body">{categoryLabels[item.category]}</Text>
                <Text variant="caption" tone={isOver ? 'danger' : 'muted'}>
                  {note}
                </Text>
              </View>
              <View style={styles.amounts}>
                <Text variant="headline" style={styles.figure}>
                  {money(item.actual)}
                </Text>
                {limit > 0 ? (
                  <Text variant="caption" tone="muted" style={styles.figure}>
                    of {money(limit)}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {budget.data.days.length > 0 ? (
        <View style={card}>
          <DayBars days={budget.data.days} currency={currency} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: space.lg,
    paddingBottom: space.xxxl,
    gap: space.md,
  },
  card: {
    padding: space.lg,
    gap: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
  link: {
    fontWeight: '600',
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  amounts: {
    alignItems: 'flex-end',
  },
});
