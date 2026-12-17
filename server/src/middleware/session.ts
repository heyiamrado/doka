import { fromNodeHeaders } from 'better-auth/node';
import type { RequestHandler } from 'express';

import { auth } from '../auth.js';
import { AppError } from '../errors.js';

export const signedIn: RequestHandler = async (req, res, next) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) throw new AppError(401, 'unauthenticated', 'Sign in first');
  res.locals.userId = session.user.id;
  next();
};
