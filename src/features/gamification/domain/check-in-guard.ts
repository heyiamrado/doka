export type Rejection = 'no_position' | 'trip_not_active' | 'too_far' | 'duplicate';

type Input = {
  isTripActive: boolean;
  distance?: number;
  radius: number;
  lastAt?: string;
  now: number;
};

const duplicateWindow = 6 * 60 * 60 * 1000;

export function blockReason({ isTripActive, distance, radius, lastAt, now }: Input): Rejection | undefined {
  if (!isTripActive) return 'trip_not_active';
  if (lastAt && now - Date.parse(lastAt) < duplicateWindow) return 'duplicate';
  if (distance === undefined) return 'no_position';
  if (distance > radius) return 'too_far';
  return undefined;
}
