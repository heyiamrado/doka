import { Router } from 'express';

import * as destinations from '../controllers/destinations.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { destinationQuery } from '../schemas/destinations.js';

export const destinationRoutes = Router();

destinationRoutes.get('/', signedIn, validate({ query: destinationQuery }), destinations.list);
