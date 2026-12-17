import type { RequestHandler } from 'express';

import type { UpdateMe } from '../schemas/me.js';
import * as users from '../services/users.js';

export const show: RequestHandler = async (_req, res) => {
  res.json(await users.findMe(res.locals.userId));
};

export const update: RequestHandler = async (_req, res) => {
  res.json(await users.updateMe(res.locals.userId, res.locals.input.body as UpdateMe));
};

export const upload: RequestHandler = async (req, res) => {
  res.json(await users.setAvatar(res.locals.userId, req.file?.buffer ?? Buffer.alloc(0)));
};

export const clear: RequestHandler = async (_req, res) => {
  res.json(await users.removeAvatar(res.locals.userId));
};
