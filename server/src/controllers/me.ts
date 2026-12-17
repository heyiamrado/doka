import type { RequestHandler } from 'express';

import type { UpdateMe } from '../schemas/me.js';
import * as users from '../services/users.js';

export const show: RequestHandler = async (_req, res) => {
  res.json(await users.findMe(res.locals.userId));
};

export const update: RequestHandler = async (_req, res) => {
  res.json(await users.updateMe(res.locals.userId, res.locals.input.body as UpdateMe));
};
