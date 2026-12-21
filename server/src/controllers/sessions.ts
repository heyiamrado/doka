import type { RequestHandler } from 'express';

import type { NewPoints, SavedSession } from '../schemas/sessions.js';
import * as sessions from '../services/sessions.js';

type Params = { tripId: string; sessionId: string };

const paramsOf = (params: unknown) => params as Params;

const userOf = (locals: Record<string, unknown>) => locals.userId as string;

export const index: RequestHandler = async (_req, res) => {
  res.json(await sessions.list(paramsOf(res.locals.input.params).tripId, userOf(res.locals)));
};

export const save: RequestHandler = async (_req, res) => {
  const { tripId, sessionId } = paramsOf(res.locals.input.params);
  const body = res.locals.input.body as SavedSession;
  res.json(await sessions.save(tripId, userOf(res.locals), sessionId, body));
};

export const points: RequestHandler = async (_req, res) => {
  const { tripId, sessionId } = paramsOf(res.locals.input.params);
  res.json(await sessions.points(tripId, userOf(res.locals), sessionId));
};

export const append: RequestHandler = async (_req, res) => {
  const { tripId, sessionId } = paramsOf(res.locals.input.params);
  await sessions.append(tripId, userOf(res.locals), sessionId, res.locals.input.body as NewPoints);
  res.status(204).end();
};
