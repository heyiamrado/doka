import { AppError } from '@/lib/app-error';
import { db, resetToSeed } from '@/lib/local-db';
import { drain, outbox } from '@/lib/outbox';

import { apiJourney, journeyCommands } from './api-journey-repository';

const mockRequest = jest.fn();

jest.mock('@/lib/api/client', () => ({ request: (...args: unknown[]) => mockRequest(...args) }));

const point = (minute: number) => ({
  lat: 10.61,
  lng: 104.18,
  at: new Date(Date.UTC(2027, 0, 10, 1, minute)).toISOString(),
});

async function freshDay() {
  const open = Object.values(db.getState().sessions).filter((item) => item.status !== 'ended');
  db.setState((state) => ({
    sessions: Object.fromEntries(Object.entries(state.sessions).filter(([, item]) => !open.includes(item))),
  }));
  const dayId = Object.values(db.getState().days).find((day) => day.tripId === 'trip-kampot')?.id ?? '';
  return apiJourney.start('trip-kampot', dayId, 'user-jane');
}

describe('apiJourney', () => {
  beforeEach(() => {
    resetToSeed();
    mockRequest.mockReset();
    outbox.setState({ commands: [] });
  });

  it('sends the start, the points and the end in order, even when the end is saved last', async () => {
    const session = await freshDay();
    await apiJourney.append(session.id, [point(1), point(2)]);
    await apiJourney.apply(session.id, 'pause');
    await apiJourney.append(session.id, [point(3)]);
    await apiJourney.apply(session.id, 'end');
    expect(outbox.getState().commands.map((item) => item.type)).toEqual([
      'session.save',
      'track.append',
      'track.append',
      'session.save',
    ]);
    mockRequest.mockResolvedValue(undefined);
    await drain(journeyCommands);
    const url = `/api/v1/trips/trip-kampot/sessions/${session.id}`;
    expect(mockRequest.mock.calls.map(([path, init]) => [path, (init as { method: string }).method])).toEqual(
      [
        [url, 'PUT'],
        [`${url}/points`, 'POST'],
        [`${url}/points`, 'POST'],
        [url, 'PUT'],
      ],
    );
    expect(JSON.parse(mockRequest.mock.calls[3]?.[1].body as string)).toMatchObject({ status: 'ended' });
    expect(outbox.getState().commands).toEqual([]);
  });

  it('keeps a day that is still waiting and loads another phone’s track from the server', async () => {
    mockRequest.mockRejectedValue(new AppError('network', 'offline'));
    const session = await freshDay();
    const remote = { ...session, id: 'remote-day', status: 'ended' as const, endedAt: point(9).at };
    mockRequest.mockReset();
    mockRequest.mockResolvedValueOnce([remote]).mockResolvedValueOnce([point(1)]);
    const days = await apiJourney.sessions('trip-kampot', 'user-jane');
    expect(days.map((item) => item.id)).toEqual(expect.arrayContaining([session.id, 'remote-day']));
    expect(await apiJourney.track('remote-day')).toEqual([point(1)]);
    expect(mockRequest).toHaveBeenLastCalledWith('/api/v1/trips/trip-kampot/sessions/remote-day/points');
  });
});
