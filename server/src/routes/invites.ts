import { Router } from 'express';

import * as invites from '../controllers/invites.js';
import { inviteLimits, wrongCodeLimits } from '../middleware/limits.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { inviteParams } from '../schemas/trips.js';

export const inviteRoutes = Router();

inviteRoutes.use(signedIn, inviteLimits, wrongCodeLimits);
inviteRoutes.get('/:code', validate({ params: inviteParams }), invites.show);
inviteRoutes.post('/:code/join', validate({ params: inviteParams }), invites.join);
