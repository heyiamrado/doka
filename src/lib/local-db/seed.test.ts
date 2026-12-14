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
    expect(stops).toHaveLength(12);
    for (const stop of stops) {
      expect(seed.days[stop.dayId]).toBeDefined();
      expect(seed.places[stop.placeId]).toBeDefined();
    }
  });
});
