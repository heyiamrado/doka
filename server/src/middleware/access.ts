import type { RequestHandler } from 'express';
import { z } from 'zod';

import { AppError, notFound } from '../errors.js';
import * as members from '../services/members.js';

type Role = 'owner' | 'editor' | 'viewer';

const tripId = z.uuid();

export const member =
  (...roles: Role[]): RequestHandler =>
  async (req, res, next) => {
    const id = tripId.safeParse(req.params.tripId);
    const role = id.success ? await members.roleOf(id.data, res.locals.userId) : undefined;
    if (!role) throw notFound('Trip not found');
    if (roles.length > 0 && !roles.includes(role)) {
      throw new AppError(403, 'forbidden', 'Your role in this trip can’t do this');
    }
    res.locals.role = role;
    next();
  };
