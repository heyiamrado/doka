import type { RequestHandler } from 'express';

import type { NewStop, SavedStop, StopChanges } from '../schemas/stops.js';
import { noteUse } from '../services/places/index.js';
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
  const added = await stops.add(tripId, res.locals.input.body as NewStop);
  await noteUse(added.placeId);
  res.status(201).json(added);
};

export const update: RequestHandler = async (_req, res) => {
  const { tripId, stopId } = paramsOf(res.locals.input.params);
  res.json(await stops.update(tripId, stopId, res.locals.input.body as StopChanges));
};

export const save: RequestHandler = async (_req, res) => {
  const { tripId, stopId } = paramsOf(res.locals.input.params);
  const saved = await stops.save(tripId, stopId, res.locals.input.body as SavedStop);
  await noteUse(saved.placeId);
  res.json(saved);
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
