const step = 50;

export const levelOf = (points: number) => Math.floor(Math.sqrt(points / step)) + 1;

export const pointsFor = (level: number) => step * (level - 1) ** 2;

export function levelProgress(points: number) {
  const level = levelOf(points);
  const from = pointsFor(level);
  const to = pointsFor(level + 1);
  return { level, from, to, ratio: (points - from) / (to - from) };
}
