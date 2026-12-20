import type { RequestHandler } from 'express';

import type { Budget } from '../schemas/trips.js';
import * as budgets from '../services/budgets.js';

const tripOf = (params: unknown) => (params as { tripId: string }).tripId;

export const index: RequestHandler = async (_req, res) => {
  res.json(await budgets.list(tripOf(res.locals.input.params)));
};

export const save: RequestHandler = async (_req, res) => {
  res.json(await budgets.save(tripOf(res.locals.input.params), res.locals.input.body as Budget));
};
