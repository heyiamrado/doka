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

const photoInput = {
  lat: 10.61,
  lng: 104.18,
  takenAt: point(5).at,
  uri: 'file:///photo.jpg',
  width: 4000,
  height: 3000,
};

describe('apiJourney photos', () => {
  beforeEach(() => {
    resetToSeed();
    mockRequest.mockReset();
    outbox.setState({ commands: [] });
  });

  it('saves the photo, then uploads the file, then sends later edits', async () => {
    const [photo] = await apiJourney.addPhotos('trip-kampot', 'user-jane', [photoInput]);
    await apiJourney.updatePhoto(photo?.id ?? '', { caption: 'Sunset', isPublic: true });
    expect(outbox.getState().commands.map((item) => [item.type, item.key])).toEqual([
      ['photo.save', `new:${photo?.id}`],
      ['photo.file', `${photo?.id}:file`],
      ['photo.save', photo?.id],
    ]);
    expect(outbox.getState().commands[2]?.body).toMatchObject({ caption: 'Sunset', isPublic: true });
  });

  it('drops a photo that never reached the server, and waits before deleting a sent one so Undo works', async () => {
    const [unsent] = await apiJourney.addPhotos('trip-kampot', 'user-jane', [photoInput]);
    await apiJourney.removePhoto(unsent?.id ?? '');
    expect(outbox.getState().commands).toEqual([]);
    const sent = Object.values(db.getState().photos).find((item) => item.tripId === 'trip-kampot');
    if (!sent) throw new Error('seed has no photo');
    const removed = await apiJourney.removePhoto(sent.id);
    const [command] = outbox.getState().commands;
    expect(command).toMatchObject({ type: 'photo.delete', key: sent.id });
    expect(command?.nextAt).toBeGreaterThan(Date.now() + 4000);
    await apiJourney.restorePhoto(removed);
    expect(outbox.getState().commands).toEqual([]);
    expect(db.getState().photos[sent.id]).toBeDefined();
  });

  it('keeps photos still waiting when the server list doesn’t have them', async () => {
    const [photo] = await apiJourney.addPhotos('trip-kampot', 'user-jane', [photoInput]);
    mockRequest.mockResolvedValue([]);
    const listed = await apiJourney.photos('trip-kampot');
    expect(listed.map((item) => item.id)).toEqual([photo?.id]);
  });
});
