import { AppError, type AppErrorCode } from '@/lib/app-error';

import { outbox, remove, update, type Command } from './store';

export type Handlers = Record<string, (command: Command) => Promise<void>>;

const permanent: AppErrorCode[] = ['validation', 'forbidden', 'not-found', 'conflict'];

const second = 1000;

export const backoff = (attempts: number, jitter = Math.random()) =>
  Math.min(2 ** attempts * 2 * second, 10 * 60 * second) * (0.8 + jitter * 0.4);

const heads = (now: number) => {
  const seen = new Set<string>();
  return outbox.getState().commands.filter((item) => {
    if (item.status === 'failed' || seen.has(item.tripId)) return false;
    seen.add(item.tripId);
    return item.nextAt <= now;
  });
};

let running: Promise<string[]> | undefined;

export function drain(handlers: Handlers, now = () => Date.now()) {
  running ??= run(handlers, now).finally(() => {
    running = undefined;
  });
  return running;
}

async function run(handlers: Handlers, now: () => number) {
  const synced = new Set<string>();
  const stuck = new Set<string>();
  for (;;) {
    const next = heads(now()).find((item) => !stuck.has(item.tripId));
    if (!next) return [...synced];
    const handler = handlers[next.type];
    try {
      if (!handler) throw new AppError('validation', `Unknown change ${next.type}`);
      await handler(next);
      remove(next.id);
      synced.add(next.tripId);
    } catch (error) {
      const code = error instanceof AppError ? error.code : 'unknown';
      const message = error instanceof Error ? error.message : 'Something went wrong.';
      if (code === 'auth') return [...synced];
      if (permanent.includes(code)) {
        update(next.id, { status: 'failed', error: message });
        synced.add(next.tripId);
        continue;
      }
      const attempts = next.attempts + 1;
      update(next.id, { attempts, nextAt: now() + backoff(attempts), error: message });
      stuck.add(next.tripId);
    }
  }
}
