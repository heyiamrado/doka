import { Router } from 'express';

import * as me from '../controllers/me.js';
import { signedIn } from '../middleware/session.js';
import { uploadLimits } from '../middleware/limits.js';
import { image } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { updateMe } from '../schemas/me.js';

export const meRoutes = Router();

meRoutes.use(signedIn);
meRoutes.get('/', me.show);
meRoutes.patch('/', validate({ body: updateMe }), me.update);
meRoutes.post('/avatar', uploadLimits, image('avatar'), me.upload);
meRoutes.delete('/avatar', me.clear);
