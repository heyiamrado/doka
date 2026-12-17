import { Router } from 'express';

import * as places from '../controllers/places.js';
import { placeLimits } from '../middleware/limits.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { placeParams, placeQuery, placeSearch } from '../schemas/places.js';

export const placeRoutes = Router();

placeRoutes.use(signedIn, placeLimits);
placeRoutes.get('/search', validate({ query: placeSearch }), places.search);
placeRoutes.get('/:placeId', validate({ params: placeParams, query: placeQuery }), places.show);
