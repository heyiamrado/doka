import { useDays, usePlaces, useStops, useTrip } from '@/features/planning';

import { computeBudget } from '../domain/budget';
import { useBudgets, useExpenses } from './use-money';

export function useBudget(tripId: string) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const expenses = useExpenses(tripId);
  const budgets = useBudgets(tripId);
  const queries = [trip, days, stops, places, expenses, budgets];
  const isError = queries.some((query) => query.isError);
  const refetch = () => queries.forEach((query) => query.refetch());

  if (!trip.data || !days.data || !stops.data || !places.data || !expenses.data || !budgets.data) {
    return { isError, refetch, data: undefined };
  }
  const categoryOf = new Map(places.data.map((place) => [place.id, place.category]));
  return {
    isError,
    refetch,
    data: computeBudget({
      limit: trip.data.budget,
      budgets: budgets.data,
      days: days.data,
      stops: stops.data,
      placeCategory: (id) => categoryOf.get(id),
      expenses: expenses.data,
    }),
  };
}
