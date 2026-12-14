import type { Photo } from '@/features/journey/domain/types';

export type Star = {
  id: string;
  userId: string;
  placeId: string;
  at: string;
};

export type Moment = Photo & {
  name: string;
};
