import { createSeed, demoUserId } from './seed';

const today = new Date(2027, 3, 10);

describe('createSeed', () => {
  const seed = createSeed(today);

  it('gives the demo user three trips', () => {
    const tripIds = Object.values(seed.members)
      .filter((member) => member.userId === demoUserId)
      .map((member) => member.tripId);
    expect(tripIds.sort()).toEqual(['trip-bali', 'trip-paris', 'trip-tokyo']);
  });

  it('keeps Tokyo active around today with five days', () => {
    const tokyo = seed.trips['trip-tokyo'];
    expect(tokyo?.startDate).toBe('2027-04-09');
    expect(tokyo?.endDate).toBe('2027-04-13');
    expect(Object.values(seed.days).filter((day) => day.tripId === 'trip-tokyo')).toHaveLength(5);
  });

  it('places every stop on a known day and place', () => {
    const stops = Object.values(seed.stops);
    expect(stops).toHaveLength(17);
    for (const stop of stops) {
      expect(seed.days[stop.dayId]).toBeDefined();
      expect(seed.places[stop.placeId]).toBeDefined();
    }
  });

  it('seeds about sixty places across three cities', () => {
    const cities = Object.values(seed.places).map((place) => place.city);
    expect(cities).toHaveLength(60);
    expect(new Set(cities)).toEqual(new Set(['Tokyo', 'Paris', 'Bali']));
  });
});
