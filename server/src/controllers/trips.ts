import type { RequestHandler } from 'express';

import type { NewTrip, TripChanges } from '../schemas/trips.js';
import * as trips from '../services/trips.js';

const tripIdOf = (params: unknown) => (params as { tripId: string }).tripId;

export const index: RequestHandler = async (_req, res) => {
  res.json(await trips.list(res.locals.userId));
};

export const create: RequestHandler = async (_req, res) => {
  res.status(201).json(await trips.create(res.locals.userId, res.locals.input.body as NewTrip));
};

export const show: RequestHandler = async (_req, res) => {
  res.json(await trips.find(tripIdOf(res.locals.input.params), res.locals.role as string));
};

export const update: RequestHandler = async (_req, res) => {
  const { params, body } = res.locals.input;
  res.json(await trips.update(tripIdOf(params), body as TripChanges));
};

export const newCode: RequestHandler = async (_req, res) => {
  res.json(await trips.newInviteCode(tripIdOf(res.locals.input.params)));
};

export const destroy: RequestHandler = async (_req, res) => {
  await trips.remove(tripIdOf(res.locals.input.params));
  res.status(204).end();
};
