import { AppError } from '@/lib/app-error';
import { db } from '@/lib/local-db';

import { apiTrips } from './api-trip-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

const trip = {
  id: 'trip-api',
  name: 'Kep weekend',
  destination: 'Kep, Cambodia',
  startDate: '2027-01-10',
  endDate: '2027-01-11',
  currency: 'USD',
  status: 'planning' as const,
  inviteCode: 'KEP234',
  createdBy: 'user-1',
};

describe('apiTrips', () => {
  beforeEach(() => mockRequest.mockReset());

  it('keeps listed trips and their days in the local DB for screens still on local data', async () => {
    mockRequest.mockResolvedValue([trip]);
    await expect(apiTrips.list('user-1')).resolves.toEqual([trip]);
    expect(db.getState().trips['trip-api']).toEqual(trip);
    const days = Object.values(db.getState().days).filter((day) => day.tripId === 'trip-api');
    expect(days.map((day) => day.date).sort()).toEqual(['2027-01-10', '2027-01-11']);
  });

  it('sends a client id and the status for its start date', async () => {
    mockRequest.mockResolvedValue(trip);
    await apiTrips.create('user-1', {
      name: 'Kep weekend',
      destination: 'Kep, Cambodia',
      startDate: '2999-01-01',
      endDate: '2999-01-02',
      currency: 'USD',
      guests: [],
    });
    const [path, init] = mockRequest.mock.calls[0] as [string, { method: string; body: string }];
    expect(path).toBe('/api/v1/trips');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({ status: 'planning', guests: [] });
    expect(JSON.parse(init.body).id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('returns null for an unknown invite code', async () => {
    mockRequest.mockRejectedValue(new AppError('not-found', 'No trip uses this code'));
    await expect(apiTrips.findByCode('zzzzzz')).resolves.toBeNull();
    expect(mockRequest).toHaveBeenCalledWith('/api/v1/invites/ZZZZZZ');
  });

  it('keeps member names locally for features still on local data', async () => {
    mockRequest.mockResolvedValue([
      { id: 'm-1', tripId: 'trip-api', userId: 'user-9', name: 'Dara', role: 'owner' },
      { id: 'm-2', tripId: 'trip-api', name: 'Mina', role: 'editor' },
    ]);
    await apiTrips.members('trip-api');
    expect(db.getState().members['m-1']).toEqual({
      id: 'm-1',
      tripId: 'trip-api',
      userId: 'user-9',
      guestName: 'Dara',
      role: 'owner',
    });
  });

  it('scopes member changes to the trip', async () => {
    mockRequest.mockResolvedValue({});
    await apiTrips.setRole('trip-api', 'm-2', 'viewer');
    expect(mockRequest).toHaveBeenCalledWith('/api/v1/trips/trip-api/members/m-2', {
      method: 'PATCH',
      body: JSON.stringify({ role: 'viewer' }),
    });
  });
});
