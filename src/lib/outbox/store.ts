import { persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import { newId } from '@/lib/ids';
import { kvStorage } from '@/lib/kv-storage';

export type Command = {
  id: string;
  tripId: string;
  type: string;
  key: string;
  body: unknown;
  createdAt: number;
  attempts: number;
  nextAt: number;
  status: 'ready' | 'failed';
  error?: string;
};

export type NewCommand = Pick<Command, 'tripId' | 'type' | 'key' | 'body'>;

type Outbox = { commands: Command[] };

export const outbox = createStore<Outbox>()(
  persist((): Outbox => ({ commands: [] }), { name: 'outbox', version: 1, storage: kvStorage }),
);

const sameTarget = (a: Pick<Command, 'tripId' | 'key'>, b: Pick<Command, 'tripId' | 'key'>) =>
  a.tripId === b.tripId && a.key === b.key;

export function enqueue(command: NewCommand, now = Date.now()) {
  const next: Command = {
    ...command,
    id: newId(),
    createdAt: now,
    attempts: 0,
    nextAt: now,
    status: 'ready',
  };
  outbox.setState(({ commands }) => ({
    commands: [...commands.filter((item) => item.status === 'failed' || !sameTarget(item, next)), next],
  }));
}

export const queued = (tripId: string) => outbox.getState().commands.filter((item) => item.tripId === tripId);

export const update = (id: string, changes: Partial<Command>) =>
  outbox.setState(({ commands }) => ({
    commands: commands.map((item) => (item.id === id ? { ...item, ...changes } : item)),
  }));

export const remove = (id: string) =>
  outbox.setState(({ commands }) => ({ commands: commands.filter((item) => item.id !== id) }));

export const retry = (id: string) =>
  update(id, { status: 'ready', attempts: 0, nextAt: 0, error: undefined });
