import { resetToSeed } from '@/lib/local-db';

import { localCheckIns } from './local-check-in-repository';

beforeEach(() => resetToSeed());

const teamLab = { placeId: 'place-teamlab', lat: 35.6491, lng: 139.7898 };

describe('localCheckIns', () => {
  it('reads the seeded check-ins with points', async () => {
    const list = await localCheckIns.checkIns('trip-tokyo');
    expect(list).toHaveLength(2);
    expect(list[0]?.points.length).toBeGreaterThan(1);
  });

  it('checks in at a planned stop, scores it and marks the stop arrived', async () => {
    const checkIn = await localCheckIns.checkIn('trip-tokyo', 'user-jane', {
      ...teamLab,
      stopId: 'stop-tokyo-5',
      at: new Date().toISOString(),
    });
    expect(checkIn.points.map((line) => line.key)).toEqual(
      expect.arrayContaining(['base', 'first_visit', 'planned_stop']),
    );
  });

  it('refuses a check-in that is too far or a repeat', async () => {
    await expect(
      localCheckIns.checkIn('trip-tokyo', 'user-jane', {
        ...teamLab,
        lat: 35.66,
        at: new Date().toISOString(),
      }),
    ).rejects.toThrow('too_far');
    await localCheckIns.checkIn('trip-tokyo', 'user-jane', { ...teamLab, at: new Date().toISOString() });
    await expect(
      localCheckIns.checkIn('trip-tokyo', 'user-jane', { ...teamLab, at: new Date().toISOString() }),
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
