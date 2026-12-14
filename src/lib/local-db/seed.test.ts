import { createSeed, demoUserId } from './seed';

const today = new Date(2027, 3, 10);

describe('createSeed', () => {
  const seed = createSeed(today);

  it('gives the demo user three trips', () => {
    const tripIds = Object.values(seed.members)
      .filter((member) => member.userId === demoUserId)
      .map((member) => member.tripId);
    expect(tripIds.sort()).toEqual(['trip-bali', 'trip-kampot', 'trip-paris']);
  });

  it('keeps Kampot active around today with five days', () => {
    const kampot = seed.trips['trip-kampot'];
    expect(kampot?.startDate).toBe('2027-04-09');
    expect(kampot?.endDate).toBe('2027-04-13');
    expect(Object.values(seed.days).filter((day) => day.tripId === 'trip-kampot')).toHaveLength(5);
  });

  it('places every stop on a known day and place', () => {
    const stops = Object.values(seed.stops);
    expect(stops).toHaveLength(17);
    for (const stop of stops) {
      expect(seed.days[stop.dayId]).toBeDefined();
      expect(seed.places[stop.placeId]).toBeDefined();
    }
  });

  it('seeds sixty-five places across four cities', () => {
    const cities = Object.values(seed.places).map((place) => place.city);
    expect(cities).toHaveLength(65);
    expect(new Set(cities)).toEqual(new Set(['Phnom Penh', 'Kampot', 'Paris', 'Bali']));
  });

  it('splits every Kampot expense exactly', () => {
    const expenses = Object.values(seed.expenses);
    expect(expenses).toHaveLength(8);
    for (const expense of expenses) {
      const total = Object.values(seed.shares)
        .filter((share) => share.expenseId === expense.id)
        .reduce((sum, share) => sum + share.amount, 0);
      expect(total).toBe(expense.baseAmount);
      expect(Number.isInteger(expense.amount)).toBe(true);
      expect(Number.isInteger(expense.baseAmount)).toBe(true);
    }
  });

  it('gives Kampot a budget per category that sums to the trip budget', () => {
    const total = Object.values(seed.budgets).reduce((sum, budget) => sum + (budget.limit ?? 0), 0);
    expect(total).toBe(seed.trips['trip-kampot']?.budget);
  });
});
