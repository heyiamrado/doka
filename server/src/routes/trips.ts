import { Router } from 'express';

import * as members from '../controllers/members.js';
import * as trips from '../controllers/trips.js';
import { member } from '../middleware/access.js';
import { signedIn } from '../middleware/session.js';
import { validate } from '../middleware/validate.js';
import { guest, memberParams, newTrip, roleChange, tripChanges, tripParams } from '../schemas/trips.js';

export const tripRoutes = Router();

tripRoutes.use(signedIn);
tripRoutes.get('/', trips.index);
tripRoutes.post('/', validate({ body: newTrip }), trips.create);
tripRoutes.get('/:tripId', member(), validate({ params: tripParams }), trips.show);
tripRoutes.patch(
  '/:tripId',
  member('owner', 'editor'),
  validate({ params: tripParams, body: tripChanges }),
  trips.update,
);
tripRoutes.delete('/:tripId', member('owner'), validate({ params: tripParams }), trips.destroy);
tripRoutes.post('/:tripId/invite-code', member('owner'), validate({ params: tripParams }), trips.newCode);
tripRoutes.get('/:tripId/members', member(), validate({ params: tripParams }), members.index);
tripRoutes.post(
  '/:tripId/members',
  member('owner', 'editor'),
  validate({ params: tripParams, body: guest }),
  members.add,
);
tripRoutes.patch(
  '/:tripId/members/:memberId',
  member('owner'),
  validate({ params: memberParams, body: roleChange }),
  members.update,
);
tripRoutes.delete(
  '/:tripId/members/:memberId',
  member('owner'),
  validate({ params: memberParams }),
  members.destroy,
);
