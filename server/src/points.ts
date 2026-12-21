import type { Category } from './categories.js';

export const basePoints: Record<Category, number> = {
  food: 10,
  cafe: 10,
  bar: 10,
  stay: 5,
  temple: 20,
  landmark: 20,
  museum: 20,
  nature: 25,
  beach: 25,
  viewpoint: 25,
  activity: 20,
  market: 10,
  shopping: 5,
  transport: 5,
  fuel: 5,
  money: 5,
  health: 5,
  other: 10,
};

type Input = {
  category: Category;
  isFirstVisit: boolean;
  isPlanned: boolean;
  plannedTime?: string;
  at: string;
};

const minutes = (time: string) => {
  const [hours = 0, rest = 0] = time.split(':').map(Number);
  return hours * 60 + rest;
};

export function scoreCheckIn({ category, isFirstVisit, isPlanned, plannedTime, at }: Input) {
  const isOnTime = !!plannedTime && Math.abs(minutes(at.slice(11, 16)) - minutes(plannedTime)) <= 30;
  const lines = [
    { key: 'base', points: basePoints[category] },
    { key: 'first_visit', points: isFirstVisit ? 15 : 0 },
    { key: 'planned_stop', points: isPlanned ? 10 : 0 },
    { key: 'on_time', points: isPlanned && isOnTime ? 5 : 0 },
  ];
  return lines.filter((line) => line.points > 0);
}
