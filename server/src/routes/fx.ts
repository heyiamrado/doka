import { Router } from 'express';

import * as fx from '../controllers/fx.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { fxQuery } from '../schemas/fx.js';

export const fxRoutes = Router();

fxRoutes.get('/', signedIn, validate({ query: fxQuery }), fx.rate);
