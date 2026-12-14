import { differenceInCalendarDays } from 'date-fns';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useBudget, type BudgetLine } from '@/features/money';
import { useCanEdit, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { toDate } from '@/lib/dates';
import { CategoryTile } from '@/screens/money/category-tile';
import { categoryLabels } from '@/screens/money/category-chips';
import {
  BudgetRing,
  Button,
  Card,
  EmptyState,
  Icon,
  MoneyText,
  Pill,
  ProgressBar,
  Skeleton,
  Text,
  space,
  useTheme,
} from '@/ui';

import { DayBars } from './day-bars';
import { StateBadge, stateLook, useStateColor } from './state';

function Loading() {
  return (
    <View style={styles.content}>
      <Skeleton height={300} />
      <Skeleton height={260} />
    </View>
  );
}

function variance(item: BudgetLine, currency: string) {
  if (item.limit === undefined && item.expected === 0) {
    return { label: item.actual > 0 ? 'Unplanned' : 'Nothing planned', tone: 'neutral' as const };
  }
  if (item.variance > 0)
    return { label: `${formatMoney(item.variance, currency)} over`, tone: 'danger' as const };
  return { label: `${formatMoney(-item.variance, currency)} left`, tone: 'success' as const };
}

function timeLeft(startDate: string, endDate: string) {
  const today = new Date();
  const toStart = differenceInCalendarDays(toDate(startDate), today);
  const left = differenceInCalendarDays(toDate(endDate), today) + 1;
  if (toStart > 0) return { label: `Starts in ${toStart} ${toStart === 1 ? 'day' : 'days'}`, days: 0 };
  if (left <= 0) return { label: 'Trip finished', days: 0 };
  return { label: `${left} ${left === 1 ? 'day' : 'days'} left`, days: left };
}

export function Budget({ tripId }: { tripId: string }) {
  const { colors } = useTheme();
  const trip = useTrip(tripId);
  const budget = useBudget(tripId);
  const canEdit = useCanEdit(tripId);
  const total = budget.data?.total;
  const ringColor = useStateColor(total?.state ?? 'none');

  if (budget.isError) {
    return (
      <EmptyState title="Couldn't load the budget" message="Check your connection and try again." pose="oops">
        <Button title="Try again" onPress={budget.refetch} />
      </EmptyState>
    );
  }
  if (!trip.data || !budget.data || !total) return <Loading />;

  const currency = trip.data.currency;
  const editBudget = () => router.push({ pathname: '/trip/[tripId]/budget-edit', params: { tripId } });
  const base = total.limit ?? total.expected;
  const when = timeLeft(trip.data.startDate, trip.data.endDate);
  const perDay = when.days > 0 && base > total.actual ? (base - total.actual) / when.days : 0;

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
      <Card style={styles.hero}>
        <BudgetRing ratio={total.ratio} color={ringColor}>
          <Text variant="caption" tone="muted">
            Spent
          </Text>
          <MoneyText
            amount={total.actual}
            currency={currency}
            variant="title"
            numberOfLines={1}
            adjustsFontSizeToFit
          />
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {total.limit !== undefined
              ? `of ${formatMoney(total.limit, currency)}`
              : `${formatMoney(total.expected, currency)} planned`}
          </Text>
          {base > 0 ? (
            <Text variant="headline" style={{ color: ringColor }}>
              {Math.round(total.ratio * 100)}%
            </Text>
          ) : null}
        </BudgetRing>
        <StateBadge
          state={total.state}
          detail={
            total.state === 'over'
              ? `${formatMoney(total.variance, currency)} over`
              : base > 0
                ? `${formatMoney(-total.variance, currency)} left`
                : undefined
          }
        />
        <Text variant="callout" tone="muted" style={styles.center}>
          {when.label}
          {perDay > 0 ? ` · about ${formatMoney(perDay, currency, { compact: perDay > 1e7 })} a day` : ''}
        </Text>
        {canEdit ? <Button title="Edit budget" variant="secondary" size="sm" onPress={editBudget} /> : null}
      </Card>

      <Card>
        <Text variant="headline">Categories</Text>
        {budget.data.categories.map((item) => {
          const chip = variance(item, currency);
          const limit = item.limit ?? item.expected;
          return (
            <Pressable
              key={item.category}
              accessibilityRole="button"
              accessibilityLabel={`${categoryLabels[item.category]}, ${formatMoney(item.actual, currency)} spent${limit ? ` of ${formatMoney(limit, currency)}` : ''}, ${stateLook[item.state].label}, ${chip.label}`}
              onPress={() =>
                router.push({
                  pathname: '/trip/[tripId]/category/[category]',
                  params: { tripId, category: item.category },
                })
              }
              style={({ pressed }) => [styles.category, { opacity: pressed ? 0.6 : 1 }]}
            >
              <CategoryTile category={item.category} size={40} />
              <View style={styles.grow}>
                <View style={styles.line}>
                  <Text variant="headline" style={styles.grow}>
                    {categoryLabels[item.category]}
                  </Text>
                  <Pill label={chip.label} tone={chip.tone} />
                </View>
                <ProgressBar ratio={item.ratio} label={`${categoryLabels[item.category]} used`} />
                <View style={styles.line}>
                  <Text variant="caption" tone="muted" style={styles.grow}>
                    {formatMoney(item.actual, currency)}
                    {limit ? ` of ${formatMoney(limit, currency)}` : ''}
                    {item.limit === undefined && item.expected > 0 ? ' planned' : ''}
                  </Text>
                  {item.state === 'warning' || item.state === 'over' ? (
                    <View style={styles.line}>
                      <Icon
                        name={stateLook[item.state].icon}
                        size={14}
                        color={item.state === 'over' ? colors.danger : colors.warning}
                      />
                      <Text variant="caption" tone={stateLook[item.state].tone}>
                        {stateLook[item.state].label}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        })}
      </Card>

      {budget.data.days.length > 0 ? (
        <Card>
          <Text variant="headline">By day</Text>
          <DayBars days={budget.data.days} currency={currency} />
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: space.lg,
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  hero: {
    alignItems: 'center',
  },
  center: {
    textAlign: 'center',
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
});
