import type { RequestHandler } from 'express';

import type { DestinationQuery } from '../schemas/destinations.js';
import * as destinations from '../services/destinations.js';

export const list: RequestHandler = (_req, res) => {
  const { q, country, province } = res.locals.input.query as DestinationQuery;
  if (q) return void res.json(destinations.search(q));
  if (country) return void res.json(destinations.provinces(country));
  res.json(destinations.cities(province ?? ''));
};
