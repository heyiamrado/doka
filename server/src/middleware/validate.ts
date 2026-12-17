import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

type Parts = { body?: ZodType; query?: ZodType; params?: ZodType };

export const validate =
  (parts: Parts): RequestHandler =>
  (req, res, next) => {
    res.locals.input = {
      body: parts.body?.parse(req.body ?? {}),
      query: parts.query?.parse(req.query),
      params: parts.params?.parse(req.params),
    };
    next();
  };
