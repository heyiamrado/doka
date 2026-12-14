import { resetToSeed } from '@/lib/local-db';

import { localJourney } from './local-journey-repository';

beforeEach(() => resetToSeed());

describe('localJourney', () => {
  it('seeds a finished Kampot day', async () => {
    const [session] = await localJourney.sessions('trip-kampot', 'user-jane');
    expect(session?.status).toBe('ended');
    expect((await localJourney.track(session?.id ?? '')).length).toBeGreaterThan(100);
  });

  it('starts, pauses, records and ends a day', async () => {
    const session = await localJourney.start('trip-kampot', 'trip-kampot-day-2', 'user-jane');
    await localJourney.append(session.id, [{ lat: 10.61, lng: 104.18, at: '2026-12-14T09:00:00.000Z' }]);
    expect(await localJourney.apply(session.id, 'pause')).toMatchObject({ status: 'paused' });
    const ended = await localJourney.apply(session.id, 'end');
    expect(ended.endedAt).toBeDefined();
    expect(await localJourney.track(session.id)).toHaveLength(1);
    await expect(localJourney.apply(session.id, 'resume')).rejects.toThrow();
  });

  it('allows one open day at a time', async () => {
    await localJourney.start('trip-kampot', 'trip-kampot-day-2', 'user-jane');
    await expect(localJourney.start('trip-paris', 'trip-paris-day-1', 'user-jane')).rejects.toThrow();
  });

  it('builds a walk through the day stops', async () => {
    const route = await localJourney.demoRoute('trip-kampot-day-2');
    expect(route.length).toBeGreaterThan(30);
  });

  it('adds, captions, removes and restores photos', async () => {
    const [photo] = await localJourney.addPhotos('trip-kampot', 'user-jane', [
      {
        lat: 10.61,
        lng: 104.18,
        takenAt: '2026-12-13T09:10:00.000Z',
        uri: 'file://a.jpg',
        width: 3,
        height: 4,
      },
    ]);
    if (!photo) throw new Error('no photo');
    expect(await localJourney.updatePhoto(photo.id, { caption: 'Lanterns' })).toMatchObject({
      caption: 'Lanterns',
    });
    const ids = async () => (await localJourney.photos('trip-kampot')).map((item) => item.id);
    const removed = await localJourney.removePhoto(photo.id);
    expect(await ids()).not.toContain(photo.id);
    await localJourney.restorePhoto(removed);
    expect(await ids()).toContain(photo.id);
  });
});
