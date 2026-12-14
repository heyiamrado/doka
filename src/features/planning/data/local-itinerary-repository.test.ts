import { resetToSeed } from '@/lib/local-db';

import { localItinerary } from './local-itinerary-repository';

const dayIds = async (dayId: string) =>
  (await localItinerary.stops('trip-tokyo')).filter((stop) => stop.dayId === dayId).map((stop) => stop.id);

describe('localItinerary', () => {
  beforeEach(() => resetToSeed());

  it('lists stops in day order', async () => {
    expect(await dayIds('trip-tokyo-day-1')).toEqual(['stop-tokyo-1', 'stop-tokyo-2', 'stop-tokyo-3']);
  });

  it('adds a stop at the end of its day', async () => {
    const stop = await localItinerary.addStop('trip-tokyo', {
      dayId: 'trip-tokyo-day-1',
      placeId: 'place-ghibli',
      expectedCost: 1000,
    });
    expect((await dayIds('trip-tokyo-day-1')).at(-1)).toBe(stop.id);
  });

  it('reorders a day', async () => {
    await localItinerary.reorder('trip-tokyo-day-1', ['stop-tokyo-3', 'stop-tokyo-1', 'stop-tokyo-2']);
    expect(await dayIds('trip-tokyo-day-1')).toEqual(['stop-tokyo-3', 'stop-tokyo-1', 'stop-tokyo-2']);
  });

  it('moves a stop to the end of another day', async () => {
    await localItinerary.updateStop('stop-tokyo-1', { dayId: 'trip-tokyo-day-2' });
    expect(await dayIds('trip-tokyo-day-1')).not.toContain('stop-tokyo-1');
    expect((await dayIds('trip-tokyo-day-2')).at(-1)).toBe('stop-tokyo-1');
  });

  it('removes and restores a stop in place', async () => {
    const stop = await localItinerary.removeStop('stop-tokyo-2');
    expect(await dayIds('trip-tokyo-day-1')).toEqual(['stop-tokyo-1', 'stop-tokyo-3']);
    await localItinerary.restoreStop(stop);
    expect(await dayIds('trip-tokyo-day-1')).toEqual(['stop-tokyo-1', 'stop-tokyo-2', 'stop-tokyo-3']);
  });
});
