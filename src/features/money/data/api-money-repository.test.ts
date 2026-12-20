import { db } from '@/lib/local-db';

import { apiMoney } from './api-money-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

const tripId = 'trip-budget';

const row = { id: 'b1', tripId, category: 'food' as const, limit: 20000, extra: 0 };

describe('apiMoney budgets', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    db.setState((state) => ({
      trips: {
        ...state.trips,
        [tripId]: {
          id: tripId,
          name: 'Kampot',
          destination: 'Kampot',
          startDate: '2027-01-10',
          endDate: '2027-01-12',
          currency: 'USD',
          status: 'planning',
          inviteCode: 'ABCDEFGHJK',
          createdBy: 'me',
        },
      },
    }));
  });

  it('reads the trip budget from the server and keeps a local copy', async () => {
    mockRequest.mockResolvedValue([row]);
    await expect(apiMoney.budgets(tripId)).resolves.toEqual([row]);
    expect(mockRequest).toHaveBeenCalledWith(`/api/v1/trips/${tripId}/budget`);
    expect(db.getState().budgets.b1).toEqual(row);
  });

  it('saves the whole budget in one request and updates the local total', async () => {
    mockRequest.mockResolvedValue([row]);
    const input = { total: 50000, rows: [{ category: 'food' as const, limit: 20000, extra: 0 }] };
    await apiMoney.saveBudget(tripId, input);
    expect(mockRequest).toHaveBeenCalledWith(`/api/v1/trips/${tripId}/budget`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    expect(db.getState().trips[tripId]?.budget).toBe(50000);
    expect(Object.values(db.getState().budgets).filter((budget) => budget.tripId === tripId)).toEqual([row]);
  });
});
