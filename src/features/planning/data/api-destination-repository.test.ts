import { apiDestinations } from './api-destination-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

describe('apiDestinations', () => {
  beforeEach(() => mockRequest.mockReset().mockResolvedValue([]));

  it('asks the server by name, by country and by province', async () => {
    await apiDestinations.search('Kep, Cambodia');
    await apiDestinations.provinces('KH');
    await apiDestinations.cities('KH-7');
    expect(mockRequest.mock.calls.map(([path]) => path)).toEqual([
      '/api/v1/destinations?q=Kep%2C+Cambodia',
      '/api/v1/destinations?country=KH',
      '/api/v1/destinations?province=KH-7',
    ]);
  });
});
