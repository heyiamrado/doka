import { request } from '@/lib/api/client';

import type { DestinationRepository } from './destination-repository';
import type { Destination } from './destinations';

const list = (params: Record<string, string>) =>
  request<Destination[]>(`/api/v1/destinations?${new URLSearchParams(params)}`);

export const apiDestinations: DestinationRepository = {
  search: (q) => list({ q }),
  provinces: (country) => list({ country }),
  cities: (province) => list({ province }),
};
