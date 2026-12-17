import { db, demoUserId, resetToSeed } from '@/lib/local-db';

import { localItinerary } from './local-itinerary-repository';
import { localTrips } from './local-trip-repository';

beforeEach(() => resetToSeed());

const input = {
  name: 'Lisbon',
  destination: 'Lisbon, Portugal',
  startDate: '2030-05-01',
  endDate: '2030-05-05',
  currency: 'EUR',
  guests: ['Leo', 'Ana'],
};

describe('localTrips', () => {
  it('lists the user trips by start date', async () => {
    const trips = await localTrips.list(demoUserId);
    expect(trips.map((trip) => trip.id)).toEqual(['trip-bali', 'trip-kampot', 'trip-paris']);
  });

  it('lists only trips the user belongs to', async () => {
    expect((await localTrips.list('user-mina')).map((trip) => trip.id)).toEqual([
      'trip-kampot',
      'trip-seoul',
    ]);
  });

  it('throws not-found for an unknown trip', async () => {
    await expect(localTrips.get('nope')).rejects.toMatchObject({ code: 'not-found' });
  });

  it('creates a trip with days, an owner and guests', async () => {
    const trip = await localTrips.create(demoUserId, input);
    expect(trip.status).toBe('planning');
    expect(trip.inviteCode).toHaveLength(10);
    expect(await localItinerary.days(trip.id)).toHaveLength(5);
    const members = await localTrips.members(trip.id);
    expect(members.map((member) => [member.name, member.role])).toEqual([
      ['Jane Traveler', 'owner'],
      ['Leo', 'editor'],
      ['Ana', 'editor'],
    ]);
  });

  it('keeps days that have stops when the range shrinks', async () => {
    await localTrips.update('trip-kampot', { endDate: db.getState().trips['trip-kampot']!.startDate });
    const days = await localItinerary.days('trip-kampot');
    expect(days).toHaveLength(5);
  });

  it('joins by code once', async () => {
    await localTrips.join('seoulhan26', demoUserId);
    await localTrips.join('SEOULHAN26', demoUserId);
    const members = await localTrips.members('trip-seoul');
    expect(members.filter((member) => member.userId === demoUserId)).toHaveLength(1);
    await expect(localTrips.join('NOPE234567', demoUserId)).rejects.toMatchObject({ code: 'not-found' });
  });

  it('removes a trip and everything in it', async () => {
    await localTrips.remove('trip-kampot');
    const state = db.getState();
    const linked = [
      state.members,
      state.days,
      state.stops,
      state.expenses,
      state.budgets,
      state.sessions,
      state.checkIns,
      state.photos,
    ]
      .flatMap((table) => Object.values(table))
      .filter((item) => item.tripId === 'trip-kampot');
    expect(await localTrips.list(demoUserId)).toHaveLength(2);
    await expect(localTrips.get('trip-kampot')).rejects.toMatchObject({ code: 'not-found' });
    expect(linked).toEqual([]);
    expect(await localItinerary.stops('trip-kampot')).toHaveLength(0);
  });
});

describe('localItinerary', () => {
  it('returns days in date order and stops in position order', async () => {
    const days = await localItinerary.days('trip-kampot');
    const stops = await localItinerary.stops('trip-kampot');
    expect(days.map((day) => day.date)).toEqual([...days.map((day) => day.date)].sort());
    expect(stops[0]?.placeId).toBe('place-durian');
    expect(stops).toHaveLength(12);
  });
});
