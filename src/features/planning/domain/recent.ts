import type { Place } from './types';

export const maxRecent = 14;

export const addRecent = (list: Place[], place: Place) =>
  [place, ...list.filter((item) => item.id !== place.id)].slice(0, maxRecent);
