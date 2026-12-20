import type { RequestHandler } from 'express';

import type { FxQuery } from '../schemas/fx.js';
import * as fx from '../services/fx.js';

export const rate: RequestHandler = async (_req, res) => {
  res.json(await fx.rate(res.locals.input.query as FxQuery));
};
