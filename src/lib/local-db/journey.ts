import type { CheckIn, Coordinate, DaySession, TrackPoint } from '@/features/journey/domain/types';
import type { Place } from '@/features/planning/domain/types';

import { walkPath } from './walk';

const seconds = 18;

const stamp = (points: Coordinate[], from: number, gap = false): TrackPoint[] =>
  points.map((point, index) => ({
    ...point,
    at: new Date(from + index * seconds * 1000).toISOString(),
    ...(gap && index === 0 ? { gap: true } : {}),
  }));

export function createJourney(date: string, places: Record<string, Place>, userId: string) {
  const at = (time: string) => new Date(`${date}T${time}:00`).getTime();
  const spot = (id: string): Coordinate => {
    const place = places[id];
    return { lat: place?.lat ?? 0, lng: place?.lng ?? 0 };
  };
  const hotel = { lat: 35.7106, lng: 139.7962 };
  const sessionId = 'session-tokyo-day-1';

  const toTemple = stamp(walkPath([hotel, spot('place-sensoji')]), at('08:40'));
  const toTower = stamp(walkPath([spot('place-sensoji'), spot('place-skytree')]), at('10:50'));
  const back = stamp(
    walkPath([spot('place-skytree'), { lat: 35.7135, lng: 139.8001 }, hotel]),
    at('15:20'),
    true,
  );
  const track = [...toTemple, ...toTower, ...back];

  const arrived = (id: string, points: TrackPoint[]) => {
    const last = points.at(-1);
    return {
      id: `check-in-${id}`,
      tripId: 'trip-tokyo',
      userId,
      sessionId,
      placeId: id,
      at: new Date(Date.parse(last?.at ?? '') + 5000).toISOString(),
    };
  };

  const session: DaySession = {
    id: sessionId,
    tripId: 'trip-tokyo',
    userId,
    dayId: 'trip-tokyo-day-1',
    status: 'ended',
    startedAt: toTemple[0]?.at ?? '',
    endedAt: back.at(-1)?.at,
  };
  const checkIns: CheckIn[] = [arrived('place-sensoji', toTemple), arrived('place-skytree', toTower)];

  return { sessions: [session], tracks: { [sessionId]: track }, checkIns };
}
