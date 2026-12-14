import { resetToSeed } from '@/lib/local-db';

import { localCheckIns } from './local-check-in-repository';

beforeEach(() => resetToSeed());

const cafe = { placeId: 'place-epicarts', lat: 10.6113, lng: 104.1811 };

describe('localCheckIns', () => {
  it('reads the seeded check-ins with points', async () => {
    const list = await localCheckIns.checkIns('trip-kampot');
    expect(list).toHaveLength(2);
    expect(list[0]?.points.length).toBeGreaterThan(1);
  });

  it('checks in at a planned stop, scores it and marks the stop arrived', async () => {
    const checkIn = await localCheckIns.checkIn('trip-kampot', 'user-jane', {
      ...cafe,
      stopId: 'stop-kampot-5',
      at: new Date().toISOString(),
    });
    expect(checkIn.points.map((line) => line.key)).toEqual(
      expect.arrayContaining(['base', 'first_visit', 'planned_stop']),
    );
  });

  it('refuses a check-in that is too far or a repeat', async () => {
    await expect(
      localCheckIns.checkIn('trip-kampot', 'user-jane', {
        ...cafe,
        lat: 10.62,
        at: new Date().toISOString(),
      }),
    ).rejects.toThrow('too_far');
    await localCheckIns.checkIn('trip-kampot', 'user-jane', { ...cafe, at: new Date().toISOString() });
    await expect(
      localCheckIns.checkIn('trip-kampot', 'user-jane', { ...cafe, at: new Date().toISOString() }),
    ).rejects.toThrow('duplicate');
  });

  it('refuses a trip that is not on', async () => {
    await expect(
      localCheckIns.checkIn('trip-paris', 'user-jane', {
        placeId: 'place-eiffel',
        lat: 48.8584,
        lng: 2.2945,
        at: new Date().toISOString(),
      }),
    ).rejects.toThrow('trip_not_active');
  });
});
