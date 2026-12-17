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

  it('follows new dates for planned and active trips only', () => {
    expect(redated('planning', '2026-12-16')).toEqual({ status: 'active' });
    expect(redated('active', '2027-01-05')).toEqual({ status: 'planning' });
    expect(redated('completed', '2026-12-16')).toEqual({});
    expect(redated('planning')).toEqual({});
    expect(statusFor('2026-12-18')).toBe('planning');
  });
});
