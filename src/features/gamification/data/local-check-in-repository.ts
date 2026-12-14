import { format } from 'date-fns';
import { generateKeyBetween } from 'fractional-indexing';
import { getDistance } from 'geolib';

import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db, isoDate, latency, type Tables } from '@/lib/local-db';
import type { Stop } from '@/features/planning/domain/types';

import { earnedBy, type Badge } from '../domain/badges';
import { blockReason } from '../domain/check-in-guard';
import { scoreCheckIn } from '../domain/points-rules';
import type { CheckInRepository } from './check-in-repository';

const dayOf = ({ days }: Tables, tripId: string, at: string) =>
  Object.values(days).find((day) => day.tripId === tripId && day.date === isoDate(new Date(at)));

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
    const state = db.getState();
    const { trips, places, stops, checkIns, badges } = state;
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

    const day = dayOf(state, tripId, input.at);
    const stop = input.stopId
      ? stops[input.stopId]
      : Object.values(stops).find((item) => item.dayId === day?.id && item.placeId === place.id);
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

  async addToPlan(checkInId) {
    await latency();
    const state = db.getState();
    const checkIn = state.checkIns[checkInId];
    if (!checkIn) throw new AppError('not-found', 'Check-in not found');
    const linked = checkIn.stopId ? state.stops[checkIn.stopId] : undefined;
    if (linked) return linked;
    const day = dayOf(state, checkIn.tripId, checkIn.at);
    if (!day) throw new AppError('validation', "This day isn't part of the trip.");
    const time = format(checkIn.at, 'HH:mm');
    const dayStops = Object.values(state.stops)
      .filter((stop) => stop.dayId === day.id)
      .sort((a, b) => (a.position < b.position ? -1 : 1));
    const next = dayStops.findIndex((stop) => (stop.time ?? '99:99') > time);
    const before = next === -1 ? dayStops.at(-1) : dayStops[next - 1];
    const after = next === -1 ? undefined : dayStops[next];
    const stop: Stop = {
      id: newId(),
      tripId: checkIn.tripId,
      dayId: day.id,
      placeId: checkIn.placeId,
      position: generateKeyBetween(before?.position ?? null, after?.position ?? null),
      time,
      expectedCost: 0,
      visit: 'arrived',
      source: 'check-in',
    };
    db.setState((current) => ({
      stops: { ...current.stops, [stop.id]: stop },
      checkIns: { ...current.checkIns, [checkIn.id]: { ...checkIn, stopId: stop.id } },
    }));
    return stop;
  },
};
