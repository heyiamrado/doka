import { db, resetToSeed } from '@/lib/local-db';

import { localCheckIns } from './local-check-in-repository';

beforeEach(() => resetToSeed());

const cafe = { placeId: 'place-epicarts', lat: 10.6113, lng: 104.1811 };

describe('localCheckIns', () => {
  it('reads the seeded check-ins with points', async () => {
    const list = await localCheckIns.checkIns('trip-kampot');
    expect(list).toHaveLength(6);
    expect(list[0]?.points.length).toBeGreaterThan(1);
  });

  it('checks in at a planned stop, scores it and marks the stop arrived', async () => {
    const { checkIn, badges } = await localCheckIns.checkIn('trip-kampot', 'user-jane', {
      ...cafe,
      stopId: 'stop-kampot-5',
      at: new Date().toISOString(),
    });
    expect(checkIn.points.map((line) => line.key)).toEqual(
      expect.arrayContaining(['base', 'first_visit', 'planned_stop']),
    );
    expect(badges).toEqual([]);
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

  it('awards day explorer on the fifth check-in of the day, once', async () => {
    const at = new Date().toISOString();
    const town = ['place-bridge', 'place-epicarts', 'place-nightmarket', 'place-museum', 'place-newmarket'];
    const earned: string[] = [];
    for (const placeId of town) {
      const place = db.getState().places[placeId];
      const result = await localCheckIns.checkIn('trip-kampot', 'user-jane', {
        placeId,
        lat: place?.lat ?? 0,
        lng: place?.lng ?? 0,
        at,
      });
      earned.push(...result.badges.map((badge) => badge.key));
    }
    expect(earned).toEqual(['day_explorer']);
    const badges = await localCheckIns.badges('user-jane');
    const fresh = badges.find((badge) => badge.key === 'day_explorer');
    expect(fresh?.seenAt).toBeUndefined();
    await localCheckIns.seeBadge(fresh?.id ?? '');
    expect(
      (await localCheckIns.badges('user-jane')).find((badge) => badge.key === 'day_explorer')?.seenAt,
    ).toBeDefined();
  });

  it('matches a place on today’s plan without being told the stop', async () => {
    const { checkIn } = await localCheckIns.checkIn('trip-kampot', 'user-jane', {
      placeId: 'place-bridge',
      lat: 10.6124,
      lng: 104.1792,
      at: new Date().toISOString(),
    });
    expect(checkIn.stopId).toBe('stop-kampot-4');
    expect(checkIn.points.map((line) => line.key)).toContain('planned_stop');
    expect(db.getState().stops['stop-kampot-4']?.visit).toBe('arrived');
  });

  it('adds an unplanned check-in to the day in time order, marked as from a check-in', async () => {
    const at = new Date();
    at.setHours(14, 32, 0, 0);
    const { checkIn } = await localCheckIns.checkIn('trip-kampot', 'user-jane', {
      placeId: 'place-nightmarket',
      lat: 10.6092,
      lng: 104.1797,
      at: at.toISOString(),
    });
    expect(checkIn.stopId).toBeUndefined();
    const stop = await localCheckIns.addToPlan(checkIn.id);
    expect(stop).toMatchObject({
      dayId: 'trip-kampot-day-2',
      time: '14:32',
      visit: 'arrived',
      source: 'check-in',
    });
    expect(db.getState().checkIns[checkIn.id]?.stopId).toBe(stop.id);
    const day = Object.values(db.getState().stops)
      .filter((item) => item.dayId === 'trip-kampot-day-2')
      .sort((a, b) => (a.position < b.position ? -1 : 1))
      .map((item) => item.time);
    expect(day).toEqual(['08:30', '11:00', '14:32', '17:30']);
    expect((await localCheckIns.addToPlan(checkIn.id)).id).toBe(stop.id);
  });
});
