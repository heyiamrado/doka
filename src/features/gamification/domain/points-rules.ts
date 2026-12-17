import { format } from 'date-fns';

import type { PointsLine } from '@/features/journey/domain/types';
import type { PlaceCategory } from '@/features/planning/domain/types';

type Input = {
  category: PlaceCategory;
  isFirstVisit: boolean;
  isPlanned: boolean;
  plannedTime?: string;
  at: Date;
};

export const basePoints: Record<PlaceCategory, number> = {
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

const minutes = (time: string) => {
  const [hours = 0, rest = 0] = time.split(':').map(Number);
  return hours * 60 + rest;
};

const isOnTime = (plannedTime: string, at: Date) =>
  Math.abs(minutes(format(at, 'HH:mm')) - minutes(plannedTime)) <= 30;

export function scoreCheckIn({ category, isFirstVisit, isPlanned, plannedTime, at }: Input): PointsLine[] {
  const lines: PointsLine[] = [
    { key: 'base', points: basePoints[category] },
    { key: 'first_visit', points: isFirstVisit ? 15 : 0 },
    { key: 'planned_stop', points: isPlanned ? 10 : 0 },
    { key: 'on_time', points: isPlanned && plannedTime && isOnTime(plannedTime, at) ? 5 : 0 },
  ];
  return lines.filter((line) => line.points > 0);
}

export const totalPoints = (lines: PointsLine[]) => lines.reduce((sum, line) => sum + line.points, 0);
