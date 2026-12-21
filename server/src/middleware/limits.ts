import { rateLimit } from 'express-rate-limit';

import { env } from '../env.js';

const tooMany =
  (message: string) =>
  (_req: unknown, res: { status: (code: number) => { json: (body: unknown) => void } }) => {
    res.status(429).json({ error: message, code: 'rate_limited' });
  };

export const limits = rateLimit({
  windowMs: 60_000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  handler: tooMany('Too many requests, try again in a minute'),
});

export const signInLimits = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooMany('Too many sign-in attempts, try again in 15 minutes'),
});

export const inviteLimits = rateLimit({
  windowMs: 10 * 60_000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooMany('Too many invite code tries, try again in 10 minutes'),
});

export const placeLimits = rateLimit({
  windowMs: 10 * 60_000,
  limit: 150,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  handler: tooMany('Too many place searches, try again in a few minutes'),
});

export const wrongCodeLimits = rateLimit({
  windowMs: 60 * 60_000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (_req, res) => res.locals.userId,
  handler: tooMany('Too many wrong invite codes, try again in an hour'),
});

export const checkInLimits = rateLimit({
  windowMs: 60 * 60_000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  handler: tooMany('Too many check-ins, try again in an hour'),
});

export const uploadLimits = rateLimit({
  windowMs: 60 * 60_000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  handler: tooMany('Too many photos, try again in an hour'),
});

export const trackLimits = rateLimit({
  windowMs: 60 * 60_000,
  limit: 1200,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  handler: tooMany('Too many route points, try again later'),
});

export const addressLimits = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: () => 'everyone',
  handler: tooMany('Address lookups are busy, try again in a minute'),
});
