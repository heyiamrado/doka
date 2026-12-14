import { demoUserId, resetToSeed } from '@/lib/local-db';

import { localItinerary } from './local-itinerary-repository';
import { localTrips } from './local-trip-repository';

beforeEach(() => resetToSeed());

describe('localTrips', () => {
  it('lists the user trips newest first', async () => {
    const trips = await localTrips.list(demoUserId);
    expect(trips.map((trip) => trip.id)).toEqual(['trip-paris', 'trip-tokyo', 'trip-bali']);
  });

  it('lists only trips the user belongs to', async () => {
    expect((await localTrips.list('user-mina')).map((trip) => trip.id)).toEqual(['trip-tokyo']);
  });

  it('throws not-found for an unknown trip', async () => {
    await expect(localTrips.get('nope')).rejects.toMatchObject({ code: 'not-found' });
  });
});

describe('localItinerary', () => {
  it('returns days in date order and stops in position order', async () => {
    const days = await localItinerary.days('trip-tokyo');
    const stops = await localItinerary.stops('trip-tokyo');
    expect(days.map((day) => day.date)).toEqual([...days.map((day) => day.date)].sort());
    expect(stops[0]?.placeId).toBe('place-sensoji');
    expect(stops).toHaveLength(12);
  });
});
