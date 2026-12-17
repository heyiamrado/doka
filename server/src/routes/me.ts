import { Router } from 'express';

import * as me from '../controllers/me.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { updateMe } from '../schemas/me.js';

export const meRoutes = Router();

meRoutes.get('/', signedIn, me.show);
meRoutes.patch('/', signedIn, validate({ body: updateMe }), me.update);
