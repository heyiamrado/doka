import { Router } from 'express';

import * as photos from '../controllers/photos.js';
import * as places from '../controllers/places.js';
import { addressLimits, placeLimits } from '../middleware/limits.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import {
  mapLink,
  nearbyQuery,
  newPlace,
  placeParams,
  placeQuery,
  placeReport,
  placeSearch,
  similarQuery,
  spot,
} from '../schemas/places.js';

export const placeRoutes = Router();

placeRoutes.use(signedIn, placeLimits);
placeRoutes.get('/search', validate({ query: placeSearch }), places.search);
placeRoutes.get('/nearby', validate({ query: nearbyQuery }), places.nearby);
placeRoutes.get('/link', validate({ query: mapLink }), places.link);
placeRoutes.get('/around', validate({ query: spot }), places.around);
placeRoutes.get('/address', addressLimits, validate({ query: spot }), places.address);
placeRoutes.get('/similar', validate({ query: similarQuery }), places.similar);
placeRoutes.post('/', validate({ body: newPlace }), places.create);
placeRoutes.get('/:placeId/photos', validate({ params: placeParams }), photos.moments);
placeRoutes.post('/:placeId/report', validate({ params: placeParams, body: placeReport }), places.report);
placeRoutes.get('/:placeId', validate({ params: placeParams, query: placeQuery }), places.show);
