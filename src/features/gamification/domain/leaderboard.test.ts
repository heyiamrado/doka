import type { CheckIn } from '@/features/journey/domain/types';

import { rankPlayers } from './leaderboard';

const checkIn = (userId: string, points: number, at: string): CheckIn => ({
  id: `${userId}-${at}`,
  tripId: 'trip-a',
  userId,
  placeId: 'place-a',
  at,
  points: [{ key: 'base', points }],
});

const players = [
  { userId: 'a', name: 'Ana' },
  { userId: 'b', name: 'Bo' },
  { userId: 'c', name: 'Cy' },
];

describe('rankPlayers', () => {
  it('ranks by points, then by who got there first', () => {
    const board = rankPlayers(players, [
      checkIn('a', 20, '2027-04-10T10:00:00'),
      checkIn('b', 20, '2027-04-10T09:00:00'),
      checkIn('b', 5, '2027-04-10T08:00:00'),
      checkIn('a', 5, '2027-04-10T07:00:00'),
    ]);
    expect(board.map((row) => [row.userId, row.rank, row.points, row.checkIns])).toEqual([
      ['b', 1, 25, 2],
      ['a', 2, 25, 2],
      ['c', 3, 0, 0],
    ]);
  });
});
