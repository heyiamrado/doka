import { AppError } from '@/lib/app-error';

import { backoff, drain } from './drain';
import { enqueue, outbox, retry } from './store';

const sent: string[] = [];

const ok = async ({ key }: { key: string }) => {
  sent.push(key);
};

const add = (tripId: string, key: string, type = 'save') => enqueue({ tripId, type, key, body: null }, 0);

describe('outbox drain', () => {
  beforeEach(() => {
    sent.length = 0;
    outbox.setState({ commands: [] });
  });

  it('sends changes in order and empties the queue', async () => {
    add('trip-a', 'one');
    add('trip-a', 'two');
    add('trip-b', 'three');
    await expect(drain({ save: ok })).resolves.toEqual(['trip-a', 'trip-b']);
    expect(sent).toEqual(['one', 'two', 'three']);
    expect(outbox.getState().commands).toEqual([]);
  });

  it('keeps only the latest change for the same thing', () => {
    add('trip-a', 'one');
    add('trip-a', 'one', 'delete');
    expect(outbox.getState().commands.map((item) => item.type)).toEqual(['delete']);
  });

  it('waits and retries later when offline, holding back the rest of that trip only', async () => {
    add('trip-a', 'one');
    add('trip-a', 'two');
    add('trip-b', 'three');
    const offline = async ({ key }: { key: string }) => {
      if (key === 'one') throw new AppError('network', 'offline');
      sent.push(key);
    };
    await drain({ save: offline }, () => 1000);
    expect(sent).toEqual(['three']);
    const [first, second] = outbox.getState().commands;
    expect(first).toMatchObject({ key: 'one', attempts: 1, status: 'ready' });
    expect(first!.nextAt).toBeGreaterThan(1000);
    expect(second).toMatchObject({ key: 'two', attempts: 0 });
    await drain({ save: ok }, () => 1000);
    expect(sent).toEqual(['three']);
    await drain({ save: ok }, () => 1_000_000);
    expect(sent).toEqual(['three', 'one', 'two']);
  });

  it('marks a change the server refuses as failed, moves on, and can retry it', async () => {
    add('trip-a', 'bad');
    add('trip-a', 'good');
    const strict = async ({ key }: { key: string }) => {
      if (key === 'bad') throw new AppError('validation', 'The shares must add up to the amount');
      sent.push(key);
    };
    await drain({ save: strict });
    expect(sent).toEqual(['good']);
    const [failed] = outbox.getState().commands;
    expect(failed).toMatchObject({ status: 'failed', error: 'The shares must add up to the amount' });
    retry(failed!.id);
    await drain({ save: ok });
    expect(outbox.getState().commands).toEqual([]);
  });

  it('stops when signed out and leaves the queue as it is', async () => {
    add('trip-a', 'one');
    const expired = async () => {
      throw new AppError('auth', 'Sign in again');
    };
    await drain({ save: expired });
    expect(outbox.getState().commands[0]).toMatchObject({ attempts: 0, status: 'ready' });
  });

  it('runs one drain at a time', async () => {
    add('trip-a', 'one');
    const first = drain({ save: ok });
    expect(drain({ save: ok })).toBe(first);
    await first;
    expect(sent).toEqual(['one']);
  });

  it('backs off from 2 s up to 10 minutes', () => {
    expect(backoff(0, 0.5)).toBe(2000);
    expect(backoff(3, 0.5)).toBe(16000);
    expect(backoff(20, 0.5)).toBe(600000);
    expect(backoff(1, 0)).toBe(3200);
  });
});
