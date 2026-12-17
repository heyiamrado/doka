export type Closeness = 'near' | 'ride' | 'far';

export const walkable = 1_000;

export const rideable = 15_000;

export const closeness = (metres: number): Closeness => {
  if (metres <= walkable) return 'near';
  if (metres <= rideable) return 'ride';
  return 'far';
};
