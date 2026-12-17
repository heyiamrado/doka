import type { RequestHandler } from 'express';

import type { PlaceSearch } from '../schemas/places.js';
import * as places from '../services/places/index.js';

export const search: RequestHandler = async (_req, res) => {
  const { q, lat, lng, countries, session } = res.locals.input.query as PlaceSearch;
  const near = lat !== undefined && lng !== undefined ? { lat, lng, countries } : undefined;
  res.json(await places.search(q, session, near));
};

export const show: RequestHandler = async (_req, res) => {
  const { placeId } = res.locals.input.params as { placeId: string };
  const { session } = res.locals.input.query as { session?: string };
  res.json(await places.details(placeId, session));
};

export const ofTrip: RequestHandler = async (_req, res) => {
  res.json(await places.ofTrip((res.locals.input.params as { tripId: string }).tripId));
};
