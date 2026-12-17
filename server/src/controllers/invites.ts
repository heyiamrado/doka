import type { RequestHandler } from 'express';

import * as invites from '../services/invites.js';

const codeOf = (params: unknown) => (params as { code: string }).code;

export const show: RequestHandler = async (_req, res) => {
  res.json(await invites.preview(codeOf(res.locals.input.params)));
};

export const join: RequestHandler = async (_req, res) => {
  res.json(await invites.join(codeOf(res.locals.input.params), res.locals.userId));
};
