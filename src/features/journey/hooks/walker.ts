import { create } from 'zustand';

import { repositories } from '@/lib/repositories';

import type { Coordinate, TrackPoint } from '../domain/types';

type Walk = {
  sessionId?: string;
  live: TrackPoint[];
  total: number;
  isMoving: boolean;
};

const tick = 400;
const pace = 18000;
const batch = 10;

export const useWalk = create<Walk>(() => ({ live: [], total: 0, isMoving: false }));

let timer: ReturnType<typeof setInterval> | undefined;
let route: Coordinate[] = [];
let buffer: TrackPoint[] = [];
let isGap = false;

function flush() {
  const { sessionId } = useWalk.getState();
  if (!sessionId || buffer.length === 0) return;
  repositories.journey.append(sessionId, buffer);
  buffer = [];
}

function step() {
  const { live } = useWalk.getState();
  const next = route[live.length];
  if (!next) {
    halt();
    return;
  }
  const last = live.at(-1);
  const at = last ? Math.max(Date.now(), Date.parse(last.at) + pace) : Date.now();
  const point: TrackPoint = { ...next, at: new Date(at).toISOString(), ...(isGap ? { gap: true } : {}) };
  isGap = false;
  buffer.push(point);
  if (buffer.length >= batch) flush();
  useWalk.setState({ live: [...live, point] });
}

export function begin(sessionId: string, path: Coordinate[], recorded: TrackPoint[], gap: boolean) {
  clearInterval(timer);
  route = path;
  buffer = [];
  isGap = gap && recorded.length > 0;
  useWalk.setState({ sessionId, live: recorded, total: path.length, isMoving: true });
  timer = setInterval(step, tick);
}

export function halt() {
  clearInterval(timer);
  timer = undefined;
  flush();
  isGap = true;
  useWalk.setState({ isMoving: false });
}

export function finish() {
  halt();
  useWalk.setState({ sessionId: undefined, live: [], total: 0 });
}
