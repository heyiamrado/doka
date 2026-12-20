import { AppError } from '@/lib/app-error';

import { rateFor, rates } from './fx';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

describe('rateFor', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    rates.setState({ pairs: {} });
  });

  it('uses the server’s rate and remembers it for offline', async () => {
    mockRequest.mockResolvedValue({ rate: 4073.9, asOf: '2026-12-20T00:00:00.000Z' });
    await expect(rateFor('USD', 'KHR')).resolves.toBe(4073.9);
    expect(mockRequest).toHaveBeenCalledWith('/api/v1/fx?base=USD&quote=KHR');
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    await expect(rateFor('USD', 'KHR')).resolves.toBe(4073.9);
  });

  it('falls back to the built-in rate offline when it has never seen the pair', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    await expect(rateFor('USD', 'THB')).resolves.toBe(35);
    await expect(rateFor('USD', 'MNT')).rejects.toThrow('No USD rate yet');
  });

  it('needs nothing for the same currency and passes on unknown currencies', async () => {
    await expect(rateFor('KHR', 'KHR')).resolves.toBe(1);
    expect(mockRequest).not.toHaveBeenCalled();
    mockRequest.mockRejectedValue(new AppError('validation', 'No exchange rate for this currency'));
    await expect(rateFor('XYZ', 'USD')).rejects.toThrow('No exchange rate');
  });
});
