import { AppError } from '@/lib/app-error';
import { db, resetToSeed } from '@/lib/local-db';
import { drain, outbox } from '@/lib/outbox';

import { apiCheckIns, checkInCommands } from './api-check-in-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

const cafe = { placeId: 'place-epicarts', lat: 10.6113, lng: 104.1811 };

describe('apiCheckIns', () => {
  beforeEach(() => {
    resetToSeed();
    mockRequest.mockReset();
    outbox.setState({ commands: [] });
  });

  it('shows a pending preview at once and takes the server’s points when it is sent', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    const at = new Date().toISOString();
    const { checkIn } = await apiCheckIns.checkIn('trip-kampot', 'user-jane', { ...cafe, at });
    expect(checkIn.isPending).toBe(true);
    expect(checkIn.points.length).toBeGreaterThan(0);
    await drain(checkInCommands);
    expect(db.getState().checkIns[checkIn.id]?.isPending).toBe(true);
    const [command] = outbox.getState().commands;
    expect(command).toMatchObject({ type: 'checkin.create', key: checkIn.id });
    expect(command?.body).toMatchObject({ ...cafe, at, isMocked: false });
    expect((command?.body as { localAt: string }).localAt).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/);
    const scored = { ...checkIn, isPending: undefined, points: [{ key: 'base', points: 10 }] };
    mockRequest.mockReset();
    mockRequest.mockResolvedValue(scored);
    await drain(checkInCommands, () => Date.now() + 60_000);
    expect(mockRequest).toHaveBeenCalledWith(
      `/api/v1/trips/trip-kampot/check-ins/${checkIn.id}`,
      expect.objectContaining({ method: 'PUT' }),
    );
    expect(db.getState().checkIns[checkIn.id]).toEqual(scored);
    expect(outbox.getState().commands).toEqual([]);
  });

  it('keeps a waiting check-in when the server list doesn’t have it yet', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    const { checkIn } = await apiCheckIns.checkIn('trip-kampot', 'user-jane', {
      ...cafe,
      at: new Date().toISOString(),
    });
    mockRequest.mockResolvedValue([]);
    const listed = await apiCheckIns.checkIns('trip-kampot');
    expect(listed.map((item) => item.id)).toEqual([checkIn.id]);
  });

  it('refuses a mock location before saving anything', async () => {
    await expect(
      apiCheckIns.checkIn('trip-kampot', 'user-jane', {
        ...cafe,
        at: new Date().toISOString(),
        isMocked: true,
      }),
    ).rejects.toThrow('mock locations');
    expect(outbox.getState().commands).toEqual([]);
  });
});
