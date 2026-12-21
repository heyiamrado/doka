import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

import { AppError } from '../errors.js';

export const missing: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found', code: 'not_found' });
};

export const errors: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message, code: error.code });
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json({
      error: error.issues.map((issue) => `${issue.path.join('.') || 'request'}: ${issue.message}`).join('; '),
      code: 'validation_failed',
    });
    return;
  }
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Body is not valid JSON', code: 'invalid_json' });
    return;
  }
  if (error?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Body is too large', code: 'too_large' });
    return;
  }
  const cause = error?.cause ?? error;
  req.log.error(
    {
      kind: error?.name,
      code: cause?.code,
      constraint: cause?.constraint,
      stack: error?.stack?.split('\n').slice(1).join('\n'),
    },
    'unhandled error',
  );
  res.status(500).json({ error: 'Something went wrong', code: 'internal' });
};
