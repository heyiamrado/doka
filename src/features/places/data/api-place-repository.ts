import { request } from '@/lib/api/client';

import type { Moment } from '../domain/types';
import { localPlaces } from './local-place-repository';
import type { PlaceRepository } from './place-repository';

export const apiPlaces: PlaceRepository = {
  ...localPlaces,

  moments: (placeId) => request<Moment[]>(`/api/v1/places/${encodeURIComponent(placeId)}/photos`),
};
