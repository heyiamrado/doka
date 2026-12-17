import type { Address } from './types';

export const placeLine = (place: Address) => {
  const parts = [place.street, place.commune, place.district, place.city, place.province];
  const seen = new Set<string>();
  return parts
    .filter((part): part is string => {
      const key = part?.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(', ');
};
