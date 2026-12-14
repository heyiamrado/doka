import type { SessionAction, SessionStatus } from './types';

const transitions: Record<SessionStatus, Partial<Record<SessionAction, SessionStatus>>> = {
  active: { pause: 'paused', end: 'ended' },
  paused: { resume: 'active', end: 'ended' },
  ended: {},
};

export const canApply = (status: SessionStatus, action: SessionAction) =>
  transitions[status][action] !== undefined;

export function nextStatus(status: SessionStatus, action: SessionAction): SessionStatus {
  const next = transitions[status][action];
  if (!next) throw new Error(`Cannot ${action} a ${status} day`);
  return next;
}
