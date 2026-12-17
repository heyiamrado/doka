import { resetToSeed } from '@/lib/local-db';

import { localItinerary } from './local-itinerary-repository';

const dayIds = async (dayId: string) =>
  (await localItinerary.stops('trip-kampot')).filter((stop) => stop.dayId === dayId).map((stop) => stop.id);

describe('localItinerary', () => {
  beforeEach(() => resetToSeed());

  it('lists stops in day order', async () => {
    expect(await dayIds('trip-kampot-day-1')).toEqual(['stop-kampot-1', 'stop-kampot-2', 'stop-kampot-3']);
  });

  it('adds a stop at the end of its day', async () => {
    const stop = await localItinerary.addStop('trip-kampot', {
      dayId: 'trip-kampot-day-1',
      placeId: 'place-bridge',
      expectedCost: 1000,
    });
    expect((await dayIds('trip-kampot-day-1')).at(-1)).toBe(stop.id);
  });

  it('reorders a day', async () => {
    await localItinerary.reorder('trip-kampot', 'trip-kampot-day-1', [
      'stop-kampot-3',
      'stop-kampot-1',
      'stop-kampot-2',
    ]);
    expect(await dayIds('trip-kampot-day-1')).toEqual(['stop-kampot-3', 'stop-kampot-1', 'stop-kampot-2']);
  });

  it('moves a stop to the end of another day', async () => {
    await localItinerary.updateStop('trip-kampot', 'stop-kampot-1', { dayId: 'trip-kampot-day-2' });
    expect(await dayIds('trip-kampot-day-1')).not.toContain('stop-kampot-1');
    expect((await dayIds('trip-kampot-day-2')).at(-1)).toBe('stop-kampot-1');
  });

  it('removes and restores a stop in place', async () => {
    const stop = await localItinerary.removeStop('trip-kampot', 'stop-kampot-2');
    expect(await dayIds('trip-kampot-day-1')).toEqual(['stop-kampot-1', 'stop-kampot-3']);
    await localItinerary.restoreStop(stop);
    expect(await dayIds('trip-kampot-day-1')).toEqual(['stop-kampot-1', 'stop-kampot-2', 'stop-kampot-3']);
  });

  it('searches demo places by name, nearest first', async () => {
    const found = await localItinerary.searchPlaces('market', 'session', {
      lat: 10.61,
      lng: 104.18,
      countries: [],
    });
    expect(found.length).toBeGreaterThan(1);
    expect(found.every((item) => item.name.toLowerCase().includes('market'))).toBe(true);
    expect(found[0]?.address).not.toBe('Paris');
    expect(await localItinerary.place(found[0]?.id ?? '')).toMatchObject({ name: found[0]?.name });
  });

  it('adds a traveller place that shows up nearby and as similar', async () => {
    const spot = { lat: 10.4833, lng: 104.3167 };
    const added = await localItinerary.addPlace({
      name: 'Bamboo Café',
      category: 'food',
      city: 'Kep',
      ...spot,
    });
    expect(added.id).toMatch(/^doka:/);
    const around = await localItinerary.nearbyPlaces({ lat: spot.lat + 0.0003, lng: spot.lng });
    expect(around[0]).toMatchObject({ id: added.id, name: 'Bamboo Café' });
    expect(around[0]?.distance).toBeLessThan(50);
    expect((await localItinerary.similarPlaces('bamboo cafe', spot)).map((place) => place.id)).toContain(
      added.id,
    );
    expect(await localItinerary.similarPlaces('bamboo cafe', { lat: 11.5, lng: 104.9 })).toEqual([]);
  });
});
