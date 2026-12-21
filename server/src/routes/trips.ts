import { Router } from 'express';

import * as budgets from '../controllers/budgets.js';
import * as checkIns from '../controllers/check-ins.js';
import * as members from '../controllers/members.js';
import * as money from '../controllers/money.js';
import * as photos from '../controllers/photos.js';
import * as places from '../controllers/places.js';
import * as sessions from '../controllers/sessions.js';
import * as stops from '../controllers/stops.js';
import * as trips from '../controllers/trips.js';
import { member } from '../middleware/access.js';
import { announces } from '../middleware/announce.js';
import { signedIn } from '../middleware/session.js';
import { checkInLimits, trackLimits, uploadLimits } from '../middleware/limits.js';
import { image } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { checkInParams, newCheckIn } from '../schemas/check-ins.js';
import { photoParams, savedPhoto } from '../schemas/photos.js';
import { newPoints, savedSession, sessionParams } from '../schemas/sessions.js';
import { expenseParams, newSettlement, savedExpense, settlementParams } from '../schemas/money.js';
import { dayParams, newStop, order, savedStop, stopChanges, stopParams } from '../schemas/stops.js';
import {
  budget,
  guest,
  memberParams,
  newTrip,
  roleChange,
  tripChanges,
  tripParams,
} from '../schemas/trips.js';

export const tripRoutes = Router();

tripRoutes.use(signedIn);
tripRoutes.get('/', trips.index);
tripRoutes.post('/', validate({ body: newTrip }), trips.create);
tripRoutes.get('/:tripId', member(), validate({ params: tripParams }), trips.show);
tripRoutes.patch(
  '/:tripId',
  announces('trip'),
  member('owner', 'editor'),
  validate({ params: tripParams, body: tripChanges }),
  trips.update,
);
tripRoutes.delete(
  '/:tripId',
  announces('trip'),
  member('owner'),
  validate({ params: tripParams }),
  trips.destroy,
);
tripRoutes.post(
  '/:tripId/invite-code',
  announces('trip'),
  member('owner'),
  validate({ params: tripParams }),
  trips.newCode,
);
tripRoutes.get('/:tripId/members', member(), validate({ params: tripParams }), members.index);
tripRoutes.post(
  '/:tripId/members',
  announces('members'),
  member('owner', 'editor'),
  validate({ params: tripParams, body: guest }),
  members.add,
);
tripRoutes.patch(
  '/:tripId/members/:memberId',
  announces('members'),
  member('owner'),
  validate({ params: memberParams, body: roleChange }),
  members.update,
);
tripRoutes.delete(
  '/:tripId/members/:memberId',
  announces('members'),
  member('owner'),
  validate({ params: memberParams }),
  members.destroy,
);

const editors = member('owner', 'editor');

tripRoutes.get('/:tripId/sessions', member(), validate({ params: tripParams }), sessions.index);
tripRoutes.put(
  '/:tripId/sessions/:sessionId',
  editors,
  validate({ params: sessionParams, body: savedSession }),
  sessions.save,
);
tripRoutes.get(
  '/:tripId/sessions/:sessionId/points',
  member(),
  validate({ params: sessionParams }),
  sessions.points,
);
tripRoutes.post(
  '/:tripId/sessions/:sessionId/points',
  editors,
  trackLimits,
  validate({ params: sessionParams, body: newPoints }),
  sessions.append,
);
tripRoutes.get('/:tripId/photos', member(), validate({ params: tripParams }), photos.index);
tripRoutes.put(
  '/:tripId/photos/:photoId',
  announces('photos'),
  member(),
  validate({ params: photoParams, body: savedPhoto }),
  photos.save,
);
tripRoutes.put(
  '/:tripId/photos/:photoId/file',
  announces('photos'),
  member(),
  validate({ params: photoParams }),
  uploadLimits,
  image('photo'),
  photos.attach,
);
tripRoutes.delete(
  '/:tripId/photos/:photoId',
  announces('photos'),
  member(),
  validate({ params: photoParams }),
  photos.remove,
);
tripRoutes.get('/:tripId/check-ins', member(), validate({ params: tripParams }), checkIns.index);
tripRoutes.put(
  '/:tripId/check-ins/:checkInId',
  announces('points'),
  announces('itinerary'),
  member(),
  checkInLimits,
  validate({ params: checkInParams, body: newCheckIn }),
  checkIns.create,
);
tripRoutes.get('/:tripId/expenses', member(), validate({ params: tripParams }), money.expenses);
tripRoutes.put(
  '/:tripId/expenses/:expenseId',
  announces('money'),
  editors,
  validate({ params: expenseParams, body: savedExpense }),
  money.saveExpense,
);
tripRoutes.delete(
  '/:tripId/expenses/:expenseId',
  announces('money'),
  editors,
  validate({ params: expenseParams }),
  money.removeExpense,
);
tripRoutes.post(
  '/:tripId/expenses/:expenseId/receipt',
  announces('money'),
  editors,
  validate({ params: expenseParams }),
  uploadLimits,
  image('receipt'),
  money.attachReceipt,
);
tripRoutes.delete(
  '/:tripId/expenses/:expenseId/receipt',
  announces('money'),
  editors,
  validate({ params: expenseParams }),
  money.clearReceipt,
);
tripRoutes.get('/:tripId/settlements', member(), validate({ params: tripParams }), money.settlements);
tripRoutes.put(
  '/:tripId/settlements/:settlementId',
  announces('money'),
  editors,
  validate({ params: settlementParams, body: newSettlement }),
  money.settle,
);
tripRoutes.get('/:tripId/budget', member(), validate({ params: tripParams }), budgets.index);
tripRoutes.put(
  '/:tripId/budget',
  announces('budget'),
  editors,
  validate({ params: tripParams, body: budget }),
  budgets.save,
);
tripRoutes.get('/:tripId/days', member(), validate({ params: tripParams }), stops.days);
tripRoutes.put(
  '/:tripId/days/:dayId/order',
  announces('itinerary'),
  editors,
  validate({ params: dayParams, body: order }),
  stops.reorder,
);
tripRoutes.get('/:tripId/places', member(), validate({ params: tripParams }), places.ofTrip);
tripRoutes.get('/:tripId/stops', member(), validate({ params: tripParams }), stops.index);
tripRoutes.post(
  '/:tripId/stops',
  announces('itinerary'),
  editors,
  validate({ params: tripParams, body: newStop }),
  stops.create,
);
tripRoutes.patch(
  '/:tripId/stops/:stopId',
  announces('itinerary'),
  editors,
  validate({ params: stopParams, body: stopChanges }),
  stops.update,
);
tripRoutes.put(
  '/:tripId/stops/:stopId',
  announces('itinerary'),
  editors,
  validate({ params: stopParams, body: savedStop }),
  stops.save,
);
tripRoutes.delete(
  '/:tripId/stops/:stopId',
  announces('itinerary'),
  editors,
  validate({ params: stopParams }),
  stops.destroy,
);
