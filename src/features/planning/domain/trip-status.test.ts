import type { Trip } from './types';
import { fresh, redated, statusFor } from './trip-status';

const trip: Trip = {
  id: 'kampot',
  name: 'Kampot',
  destination: 'Kampot',
  startDate: '2026-12-20',
  endDate: '2026-12-22',
  currency: 'USD',
  status: 'planning',
  inviteCode: 'ABCDEFGHJK',
  createdBy: 'me',
};

describe('trip status by date', () => {
  beforeEach(() => jest.useFakeTimers().setSystemTime(new Date(2026, 11, 17, 9)));
  afterEach(() => jest.useRealTimers());

  it('starts a planned trip once its first day comes', () => {
    expect(fresh(trip).status).toBe('planning');
    expect(fresh({ ...trip, startDate: '2026-12-17' }).status).toBe('active');
    expect(fresh({ ...trip, startDate: '2026-12-16', status: 'completed' }).status).toBe('completed');
  });

  it('completes a trip once its last day has passed, and keeps one started early', () => {
    const past = { ...trip, startDate: '2026-12-12', endDate: '2026-12-16' };
    expect(fresh({ ...past, status: 'active' }).status).toBe('completed');
    expect(fresh(past).status).toBe('completed');
    expect(fresh({ ...trip, endDate: '2026-12-17', startDate: '2026-12-15', status: 'active' }).status).toBe(
      'active',
    );
    expect(fresh({ ...trip, status: 'active' }).status).toBe('active');
    expect(fresh({ ...past, status: 'archived' }).status).toBe('archived');
  });

  it('follows new dates unless the trip is archived', () => {
    expect(redated(trip, { startDate: '2026-12-16' })).toEqual({ status: 'active' });
    expect(
      redated({ ...trip, status: 'active' }, { startDate: '2027-01-05', endDate: '2027-01-08' }),
    ).toEqual({
      status: 'planning',
    });
    expect(redated({ ...trip, status: 'completed' }, { startDate: '2026-12-16' })).toEqual({
      status: 'active',
    });
    expect(
      redated({ ...trip, status: 'active' }, { endDate: '2026-12-16', startDate: '2026-12-14' }),
    ).toEqual({
      status: 'completed',
    });
    expect(redated({ ...trip, status: 'archived' }, { startDate: '2026-12-16' })).toEqual({});
    expect(redated(trip, {})).toEqual({});
    expect(statusFor({ startDate: '2026-12-18', endDate: '2026-12-20' })).toBe('planning');
  });
});
