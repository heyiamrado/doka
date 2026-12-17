import type { RequestHandler } from 'express';

import * as users from '../services/users.js';

export const check: RequestHandler = async (_req, res) => {
  const { username } = res.locals.input.params as { username: string };
  res.json(await users.isFree(username));
};
