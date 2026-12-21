import type { RequestHandler } from 'express';

import type { NewCheckIn } from '../schemas/check-ins.js';
import * as checkIns from '../services/check-ins.js';

type Params = { tripId: string; checkInId: string };

const paramsOf = (params: unknown) => params as Params;

export const index: RequestHandler = async (_req, res) => {
  res.json(await checkIns.list(paramsOf(res.locals.input.params).tripId));
};

export const create: RequestHandler = async (_req, res) => {
  const { tripId, checkInId } = paramsOf(res.locals.input.params);
  const body = res.locals.input.body as NewCheckIn;
  res.json(
    await checkIns.create(tripId, res.locals.userId as string, checkInId, body, res.locals.role !== 'viewer'),
  );
};
