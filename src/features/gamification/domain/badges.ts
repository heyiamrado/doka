import type { CheckIn } from '@/features/journey/domain/types';

export type BadgeKey =
  | 'first_steps'
  | 'day_explorer'
  | 'trip_collector'
  | 'globetrotter'
  | 'marathon'
  | 'budget_hero'
  | 'squad_goals'
  | 'all_square';

export type Badge = {
  id: string;
  userId: string;
  key: BadgeKey;
  tripId?: string;
  earnedAt: string;
  seenAt?: string;
};

export const badgeInfo: Record<BadgeKey, { title: string; criteria: string }> = {
  first_steps: { title: 'First steps', criteria: 'Check in for the first time.' },
  day_explorer: { title: 'Day explorer', criteria: 'Check in 5 times in one day.' },
  trip_collector: { title: 'Collector', criteria: 'Check in 10 times on one trip.' },
  globetrotter: { title: 'Globetrotter', criteria: 'Check in in 3 different countries.' },
  marathon: { title: 'Marathon', criteria: 'Walk 42 km on one trip.' },
  budget_hero: { title: 'Budget hero', criteria: 'Finish a trip within its budget.' },
  squad_goals: { title: 'Squad goals', criteria: 'Check in with 2 friends at once.' },
  all_square: { title: 'All square', criteria: 'Finish a trip with every balance settled.' },
};

export const badgeKeys = Object.keys(badgeInfo) as BadgeKey[];

const day = (iso: string) => new Date(iso).toDateString();

export function earnedBy(checkIn: CheckIn, mine: CheckIn[], owned: BadgeKey[]): BadgeKey[] {
  const all = [...mine, checkIn];
  const rules: [BadgeKey, boolean][] = [
    ['first_steps', all.length === 1],
    ['day_explorer', all.filter((item) => day(item.at) === day(checkIn.at)).length >= 5],
    ['trip_collector', all.filter((item) => item.tripId === checkIn.tripId).length >= 10],
  ];
  return rules.filter(([key, isMet]) => isMet && !owned.includes(key)).map(([key]) => key);
}
