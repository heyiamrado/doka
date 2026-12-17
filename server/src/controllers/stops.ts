import type { RequestHandler } from 'express';

import type { NewStop, SavedStop, StopChanges } from '../schemas/stops.js';
import * as stops from '../services/stops.js';

type Params = { tripId: string; stopId: string; dayId: string };

const paramsOf = (params: unknown) => params as Params;

export const days: RequestHandler = async (_req, res) => {
  res.json(await stops.days(paramsOf(res.locals.input.params).tripId));
};

export const index: RequestHandler = async (_req, res) => {
  res.json(await stops.list(paramsOf(res.locals.input.params).tripId));
};

export const create: RequestHandler = async (_req, res) => {
  const { tripId } = paramsOf(res.locals.input.params);
  res.status(201).json(await stops.add(tripId, res.locals.input.body as NewStop));
};

export const update: RequestHandler = async (_req, res) => {
  const { tripId, stopId } = paramsOf(res.locals.input.params);
  res.json(await stops.update(tripId, stopId, res.locals.input.body as StopChanges));
};

export const save: RequestHandler = async (_req, res) => {
  const { tripId, stopId } = paramsOf(res.locals.input.params);
  res.json(await stops.save(tripId, stopId, res.locals.input.body as SavedStop));
};

export const destroy: RequestHandler = async (_req, res) => {
  const { tripId, stopId } = paramsOf(res.locals.input.params);
  res.json(await stops.remove(tripId, stopId));
};

export const reorder: RequestHandler = async (_req, res) => {
  const { tripId, dayId } = paramsOf(res.locals.input.params);
  await stops.reorder(tripId, dayId, (res.locals.input.body as { ids: string[] }).ids);
  res.status(204).end();
};
