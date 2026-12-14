import { getDistance } from 'geolib';

import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db, latency } from '@/lib/local-db';

import { earnedBy, type Badge } from '../domain/badges';
import { blockReason } from '../domain/check-in-guard';
import { scoreCheckIn } from '../domain/points-rules';
import type { CheckInRepository } from './check-in-repository';

export const localCheckIns: CheckInRepository = {
  async checkIns(tripId) {
    await latency();
    return Object.values(db.getState().checkIns)
      .filter((checkIn) => checkIn.tripId === tripId)
      .sort((a, b) => a.at.localeCompare(b.at));
  },

  async mine(userId) {
    await latency();
    return Object.values(db.getState().checkIns)
      .filter((checkIn) => checkIn.userId === userId)
      .sort((a, b) => a.at.localeCompare(b.at));
  },

  async badges(userId) {
    await latency();
    return Object.values(db.getState().badges)
      .filter((badge) => badge.userId === userId)
      .sort((a, b) => a.earnedAt.localeCompare(b.earnedAt));
  },

  async seeBadge(id) {
    await latency();
    db.setState((state) => {
      const badge = state.badges[id];
      return badge
        ? { badges: { ...state.badges, [id]: { ...badge, seenAt: new Date().toISOString() } } }
        : {};
    });
  },

  async checkIn(tripId, userId, input) {
    await latency();
    const { trips, places, stops, checkIns, badges } = db.getState();
    const trip = trips[tripId];
    const place = places[input.placeId];
    if (!trip || !place) throw new AppError('not-found', 'Place not found');
    const all = Object.values(checkIns).filter((checkIn) => checkIn.userId === userId);
    const mine = all.filter((checkIn) => checkIn.placeId === place.id);
    const at = new Date(input.at);
    const reason = blockReason({
      isTripActive: trip.status === 'active',
      distance: getDistance(
        { latitude: input.lat, longitude: input.lng },
        { latitude: place.lat, longitude: place.lng },
      ),
      radius: place.radius,
      lastAt: mine
        .map((checkIn) => checkIn.at)
        .sort()
        .at(-1),
      now: at.getTime(),
    });
    if (reason) throw new AppError('validation', reason);

    const stop = input.stopId ? stops[input.stopId] : undefined;
    const checkIn = {
      id: newId(),
      tripId,
      userId,
      placeId: place.id,
      stopId: stop?.id,
      sessionId: input.sessionId,
      at: input.at,
      points: scoreCheckIn({
        category: place.category,
        isFirstVisit: mine.length === 0,
        isPlanned: !!stop,
        plannedTime: stop?.time,
        at,
      }),
    };
    const owned = Object.values(badges)
      .filter((badge) => badge.userId === userId)
      .map((badge) => badge.key);
    const earned: Badge[] = earnedBy(checkIn, all, owned).map((key) => ({
      id: newId(),
      userId,
      key,
      tripId,
      earnedAt: input.at,
    }));
    db.setState((state) => ({
      checkIns: { ...state.checkIns, [checkIn.id]: checkIn },
      stops: stop ? { ...state.stops, [stop.id]: { ...stop, visit: 'arrived' } } : state.stops,
      badges: { ...state.badges, ...Object.fromEntries(earned.map((badge) => [badge.id, badge])) },
    }));
    return { checkIn, badges: earned };
  },
};
