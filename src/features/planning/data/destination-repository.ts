import type { Destination } from './destinations';

export type DestinationRepository = {
  search: (query: string) => Promise<Destination[]>;
  provinces: (code: string) => Promise<Destination[]>;
  cities: (provinceId: string) => Promise<Destination[]>;
};
