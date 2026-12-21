import type { RequestHandler } from 'express';

import type { SavedPhoto } from '../schemas/photos.js';
import * as photos from '../services/photos.js';

type Params = { tripId: string; photoId: string };

const paramsOf = (params: unknown) => params as Params;

const userOf = (locals: Record<string, unknown>) => locals.userId as string;

export const index: RequestHandler = async (_req, res) => {
  res.json(await photos.list(paramsOf(res.locals.input.params).tripId));
};

export const save: RequestHandler = async (_req, res) => {
  const { tripId, photoId } = paramsOf(res.locals.input.params);
  res.json(await photos.save(tripId, userOf(res.locals), photoId, res.locals.input.body as SavedPhoto));
};

export const attach: RequestHandler = async (req, res) => {
  const { tripId, photoId } = paramsOf(res.locals.input.params);
  res.json(await photos.attach(tripId, userOf(res.locals), photoId, req.file?.buffer ?? Buffer.alloc(0)));
};

export const remove: RequestHandler = async (_req, res) => {
  const { tripId, photoId } = paramsOf(res.locals.input.params);
  await photos.remove(tripId, userOf(res.locals), photoId);
  res.status(204).end();
};

export const moments: RequestHandler = async (_req, res) => {
  res.json(await photos.moments((res.locals.input.params as { placeId: string }).placeId));
};
