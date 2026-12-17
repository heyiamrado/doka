import { Router } from 'express';

import * as usernames from '../controllers/usernames.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { usernameParams } from '../schemas/me.js';

export const usernameRoutes = Router();

usernameRoutes.get('/:username', signedIn, validate({ params: usernameParams }), usernames.check);
