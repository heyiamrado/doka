import { randomUUID } from 'node:crypto';

import { pinoHttp } from 'pino-http';

import { env } from '../env.js';

const header = 'x-request-id';
const valid = /^[\w-]{8,64}$/;

export const logger = pinoHttp({
  level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
  genReqId: (req, res) => {
    const given = req.headers[header];
    const id = typeof given === 'string' && valid.test(given) ? given : randomUUID();
    res.setHeader(header, id);
    return id;
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'req.body',
      '*.password',
      '*.email',
      '*.token',
    ],
    remove: true,
  },
});
