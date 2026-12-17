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
    mockRequest.mockResolvedValueOnce([stop]);
    await apiItinerary.stops('trip-api');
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
});
