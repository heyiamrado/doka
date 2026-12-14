import type { Moment, Star } from '../domain/types';

export type PlaceRepository = {
  stars(placeId: string): Promise<Star[]>;
  toggleStar(userId: string, placeId: string): Promise<boolean>;
  moments(placeId: string): Promise<Moment[]>;
};
