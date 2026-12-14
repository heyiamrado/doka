import type { CheckIn } from '@/features/journey/domain/types';

import { totalPoints } from './points-rules';

export type Player = { userId: string; name: string };

export type Standing = Player & { rank: number; points: number; checkIns: number; lastAt?: string };

export function rankPlayers(players: Player[], checkIns: CheckIn[]): Standing[] {
  return players
    .map((player) => {
      const mine = checkIns.filter((checkIn) => checkIn.userId === player.userId);
      return {
        ...player,
        points: mine.reduce((sum, checkIn) => sum + totalPoints(checkIn.points), 0),
        checkIns: mine.length,
        lastAt: mine
          .map((checkIn) => checkIn.at)
          .sort()
          .at(-1),
      };
    })
    .sort((a, b) => b.points - a.points || (a.lastAt ?? '~').localeCompare(b.lastAt ?? '~'))
    .map((player, index) => ({ ...player, rank: index + 1 }));
}
