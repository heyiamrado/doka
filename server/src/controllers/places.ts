import type { RequestHandler } from 'express';

import type { NewPlace, PlaceReport, PlaceSearch, Spot } from '../schemas/places.js';
import * as places from '../services/places/index.js';
import { openLink } from '../services/places/link.js';

const userOf = (locals: Record<string, unknown>) => locals.userId as string;

export const search: RequestHandler = async (_req, res) => {
  const { q, lat, lng, countries, session } = res.locals.input.query as PlaceSearch;
  const near = lat !== undefined && lng !== undefined ? { lat, lng, countries } : undefined;
  res.json(await places.search(userOf(res.locals), q, session, near));
};

export const nearby: RequestHandler = async (_req, res) => {
  const { lat, lng, radius } = res.locals.input.query as Spot & { radius: number };
  res.json(await places.nearby(userOf(res.locals), { lat, lng }, radius));
};

export const around: RequestHandler = async (_req, res) => {
  const { lat, lng } = res.locals.input.query as Spot;
  res.json(await places.around(userOf(res.locals), { lat, lng }));
};

export const address: RequestHandler = async (_req, res) => {
  const { lat, lng } = res.locals.input.query as Spot;
  res.json(await places.addressAt({ lat, lng }));
};

export const link: RequestHandler = async (_req, res) => {
  const { url, lat, lng } = res.locals.input.query as { url: string; lat?: number; lng?: number };
  const near = lat !== undefined && lng !== undefined ? { lat, lng } : undefined;
  res.json(await openLink(userOf(res.locals), url, near));
};

export const similar: RequestHandler = async (_req, res) => {
  const { name, lat, lng } = res.locals.input.query as Spot & { name: string };
  res.json(await places.similar(userOf(res.locals), name, { lat, lng }));
};

export const create: RequestHandler = async (_req, res) => {
  res.status(201).json(await places.create(userOf(res.locals), res.locals.input.body as NewPlace));
};

export const show: RequestHandler = async (_req, res) => {
  const { placeId } = res.locals.input.params as { placeId: string };
  const { session } = res.locals.input.query as { session?: string };
  res.json(await places.details(userOf(res.locals), placeId, session));
};

export const report: RequestHandler = async (_req, res) => {
  const { placeId } = res.locals.input.params as { placeId: string };
  await places.report(userOf(res.locals), placeId, (res.locals.input.body as PlaceReport).reason);
  res.status(204).end();
};

export const ofTrip: RequestHandler = async (_req, res) => {
  res.json(await places.ofTrip((res.locals.input.params as { tripId: string }).tripId));
};
