import type { RequestHandler } from 'express';

import { forget } from '../live.js';
import * as members from '../services/members.js';

type Params = { tripId: string; memberId: string };

const paramsOf = (params: unknown) => params as Params;

export const index: RequestHandler = async (_req, res) => {
  res.json(await members.list(paramsOf(res.locals.input.params).tripId));
};

export const add: RequestHandler = async (_req, res) => {
  const { name } = res.locals.input.body as { name: string };
  res.status(201).json(await members.addGuest(paramsOf(res.locals.input.params).tripId, name));
};

export const update: RequestHandler = async (_req, res) => {
  const { tripId, memberId } = paramsOf(res.locals.input.params);
  const { role } = res.locals.input.body as { role: 'editor' | 'viewer' };
  res.json(await members.setRole(tripId, memberId, role));
};

export const destroy: RequestHandler = async (_req, res) => {
  const { tripId, memberId } = paramsOf(res.locals.input.params);
  const userId = await members.remove(tripId, memberId);
  if (userId) await forget(tripId, userId);
  res.status(204).end();
};
