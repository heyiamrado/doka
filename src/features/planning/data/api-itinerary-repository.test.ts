import { db } from '@/lib/local-db';

import { apiItinerary } from './api-itinerary-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

const stop = {
  id: 'stop-api',
  tripId: 'trip-api',
  dayId: 'day-api',
  placeId: 'place-kep',
  position: 'a0',
  expectedCost: 0,
  time: '09:00',
};

describe('apiItinerary', () => {
  beforeEach(() => mockRequest.mockReset());

  it('replaces the trip’s local days and stops with the server’s', async () => {
    mockRequest.mockResolvedValueOnce([{ id: 'day-api', tripId: 'trip-api', date: '2027-01-10' }]);
    await apiItinerary.days('trip-api');
    const kep = {
      id: 'ChIJkep0000001',
      name: 'Kep Beach',
      city: 'Kep',
      category: 'nature',
      lat: 10.48,
      lng: 104.31,
      radius: 200,
    };
    mockRequest.mockImplementation((url: string) =>
      Promise.resolve(url.endsWith('/places') ? [kep] : [stop]),
    );
    await apiItinerary.stops('trip-api');
    expect(db.getState().places[kep.id]).toEqual(kep);
    expect(Object.values(db.getState().days).filter((day) => day.tripId === 'trip-api')).toHaveLength(1);
    expect(db.getState().stops['stop-api']).toEqual(stop);
    expect(mockRequest).toHaveBeenCalledWith('/api/v1/trips/trip-api/stops');
  });

  it('sends cleared fields as null so the server clears them too', async () => {
    mockRequest.mockResolvedValueOnce({ ...stop, time: undefined });
    await apiItinerary.updateStop('trip-api', 'stop-api', { time: undefined, expectedCost: 300 });
    const [url, init] = mockRequest.mock.calls[0];
    expect(url).toBe('/api/v1/trips/trip-api/stops/stop-api');
    expect(JSON.parse(init.body)).toEqual({ time: null, expectedCost: 300 });
  });

  it('puts a removed stop back with its id and position', async () => {
    mockRequest.mockResolvedValueOnce(stop);
    await apiItinerary.removeStop('trip-api', 'stop-api');
    expect(db.getState().stops['stop-api']).toBeUndefined();
    mockRequest.mockResolvedValueOnce(stop);
    await apiItinerary.restoreStop(stop);
    const [url, init] = mockRequest.mock.calls[1];
    expect(url).toBe('/api/v1/trips/trip-api/stops/stop-api');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body)).toEqual({
      dayId: 'day-api',
      placeId: 'place-kep',
      position: 'a0',
      expectedCost: 0,
      time: '09:00',
    });
    expect(db.getState().stops['stop-api']).toEqual(stop);
  });

  it('saves a new place with a client id and keeps it locally', async () => {
    const saved = {
      id: 'doka:abc',
      name: 'Bamboo Café',
      city: 'Kep',
      category: 'food',
      lat: 10.48,
      lng: 104.31,
      radius: 50,
    };
    mockRequest.mockResolvedValueOnce(saved);
    await apiItinerary.addPlace({
      name: 'Bamboo Café',
      city: 'Kep',
      category: 'food',
      lat: 10.48,
      lng: 104.31,
    });
    const [url, init] = mockRequest.mock.calls[0];
    expect(url).toBe('/api/v1/places');
    expect(JSON.parse(init.body)).toMatchObject({ name: 'Bamboo Café', category: 'food' });
    expect(JSON.parse(init.body).id).toMatch(/^[0-9a-f-]{36}$/);
    expect(db.getState().places['doka:abc']).toEqual(saved);
  });

  it('loads saved places around a spot and keeps them on the phone', async () => {
    const stall = {
      id: 'doka:stall-1',
      name: 'Crab Stall',
      city: 'Kep',
      category: 'food',
      lat: 10.48,
      lng: 104.31,
      radius: 50,
    };
    mockRequest.mockResolvedValueOnce([stall]);
    expect(await apiItinerary.savedAround({ lat: 10.48, lng: 104.31 })).toEqual([stall]);
    expect(mockRequest).toHaveBeenCalledWith('/api/v1/places/around?lat=10.48&lng=104.31');
    expect(db.getState().places['doka:stall-1']).toEqual(stall);
  });
});
