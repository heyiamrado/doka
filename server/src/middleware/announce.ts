import type { RequestHandler } from 'express';

import { announce, type Topic } from '../live.js';

export const announces =
  (topic: Topic): RequestHandler =>
  (req, res, next) => {
    res.on('finish', () => {
      const { tripId } = req.params;
      if (res.statusCode < 300 && typeof tripId === 'string') announce(tripId, topic);
    });
    next();
  };
