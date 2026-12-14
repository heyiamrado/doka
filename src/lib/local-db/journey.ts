import type { CheckIn, Coordinate, DaySession, TrackPoint } from '@/features/journey/domain/types';
import type { Badge } from '@/features/gamification/domain/badges';
import { scoreCheckIn } from '@/features/gamification/domain/points-rules';
import type { Place } from '@/features/planning/domain/types';

import { walkPath } from './walk';

const seconds = 18;

const stamp = (points: Coordinate[], from: number, gap = false): TrackPoint[] =>
  points.map((point, index) => ({
    ...point,
    at: new Date(from + index * seconds * 1000).toISOString(),
    ...(gap && index === 0 ? { gap: true } : {}),
  }));

export function createJourney(date: string, places: Record<string, Place>, userId: string, baliEnd: string) {
  const at = (time: string) => new Date(`${date}T${time}:00`).getTime();
  const spot = (id: string): Coordinate => {
    const place = places[id];
    return { lat: place?.lat ?? 0, lng: place?.lng ?? 0 };
  };
  const hotel = { lat: 10.606, lng: 104.178 };
  const sessionId = 'session-kampot-day-1';

  const toRoundabout = stamp(walkPath([hotel, spot('place-durian')]), at('08:40'));
  const toMarket = stamp(walkPath([spot('place-durian'), spot('place-oldmarket')]), at('10:50'));
  const back = stamp(
    walkPath([spot('place-oldmarket'), { lat: 10.6085, lng: 104.1801 }, hotel]),
    at('15:20'),
    true,
  );
  const track = [...toRoundabout, ...toMarket, ...back];

  const visit = (who: string, id: string, plannedTime: string, at: Date, stopId?: string): CheckIn => ({
    id: `check-in-${who}-${id}`,
    tripId: 'trip-kampot',
    userId: who,
    sessionId: who === userId ? sessionId : undefined,
    stopId,
    placeId: id,
    at: at.toISOString(),
    points: scoreCheckIn({
      category: places[id]?.category ?? 'other',
      isFirstVisit: true,
      isPlanned: true,
      plannedTime,
      at,
    }),
  });
  const after = (points: TrackPoint[], minutes: number) =>
    new Date(Date.parse(points.at(-1)?.at ?? '') + 5000 + minutes * 60000);
  const arrived = (id: string, stopId: string, plannedTime: string, points: TrackPoint[]) =>
    visit(userId, id, plannedTime, after(points, 0), stopId);
  const session: DaySession = {
    id: sessionId,
    tripId: 'trip-kampot',
    userId,
    dayId: 'trip-kampot-day-1',
    status: 'ended',
    startedAt: toRoundabout[0]?.at ?? '',
    endedAt: back.at(-1)?.at,
  };
  const checkIns: CheckIn[] = [
    arrived('place-durian', 'stop-kampot-1', '09:00', toRoundabout),
    arrived('place-oldmarket', 'stop-kampot-2', '11:30', toMarket),
    visit('user-dara', 'place-durian', '09:00', after(toRoundabout, 2)),
    visit('user-dara', 'place-oldmarket', '11:30', after(toMarket, 3)),
    visit('user-dara', 'place-museum', '15:00', new Date(`${date}T15:10:00`)),
    visit('user-mina', 'place-durian', '09:00', after(toRoundabout, 4)),
  ];
  const first = (who: string, at: string): Badge => ({
    id: `badge-${who}-first_steps`,
    userId: who,
    key: 'first_steps',
    tripId: 'trip-kampot',
    earnedAt: at,
    seenAt: at,
  });
  const ended = `${baliEnd}T18:00:00`;
  const badges: Badge[] = [
    ...checkIns
      .filter((checkIn) => checkIn.placeId === 'place-durian')
      .map((checkIn) => first(checkIn.userId, checkIn.at)),
    {
      id: 'badge-jane-budget_hero',
      userId,
      key: 'budget_hero',
      tripId: 'trip-bali',
      earnedAt: ended,
      seenAt: ended,
    },
    {
      id: 'badge-jane-all_square',
      userId,
      key: 'all_square',
      tripId: 'trip-bali',
      earnedAt: ended,
      seenAt: ended,
    },
  ];

  return { sessions: [session], tracks: { [sessionId]: track }, checkIns, badges };
}
