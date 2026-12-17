import { eachDayOfInterval } from 'date-fns';

import { AppError } from '@/lib/app-error';
import { toDate, toIso } from '@/lib/dates';
import { newId } from '@/lib/ids';
import { db, type MemberRecord, type Tables } from '@/lib/local-db';

import { newCode } from '../domain/invite-code';
import { fresh, redated, statusFor } from '../domain/trip-status';
import type { Day, Member, Trip } from '../domain/types';
import type { TripRepository } from './trip-repository';

const live = () => Object.values(db.getState().trips).map(fresh);

const find = (id: string) => {
  const trip = db.getState().trips[id];
  if (!trip) throw new AppError('not-found', 'Trip not found.');
  return fresh(trip);
};

const toMember = (record: MemberRecord, profiles: Tables['profiles']): Member => ({
  id: record.id,
  tripId: record.tripId,
  userId: record.userId,
  role: record.role,
  name: (record.userId && profiles[record.userId]?.name) || record.guestName || 'Traveler',
});

const without = <T>(table: Record<string, T>, keep: (item: T) => boolean) =>
  Object.fromEntries(Object.entries(table).filter(([, item]) => keep(item)));

const daysFor = (trip: Trip, existing: Day[], hasStops: (dayId: string) => boolean) => {
  const dates = eachDayOfInterval({ start: toDate(trip.startDate), end: toDate(trip.endDate) }).map(toIso);
  const byDate = new Map(existing.map((day) => [day.date, day]));
  const inRange = dates.map((date) => byDate.get(date) ?? { id: newId(), tripId: trip.id, date });
  const kept = existing.filter((day) => !dates.includes(day.date) && hasStops(day.id));
  return [...inRange, ...kept];
};

export const keepTrip = (stored: Trip) => {
  const trip = fresh(stored);
  db.setState((state) => {
    const existing = Object.values(state.days).filter((day) => day.tripId === trip.id);
    const usedDays = new Set(Object.values(state.stops).map((stop) => stop.dayId));
    const days = daysFor(trip, existing, (dayId) => usedDays.has(dayId));
    const others = without(state.days, (day) => day.tripId !== trip.id);
    return {
      trips: { ...state.trips, [trip.id]: trip },
      days: { ...others, ...Object.fromEntries(days.map((day) => [day.id, day])) },
    };
  });
  return trip;
};

export const localTrips: TripRepository = {
  async list(userId) {
    const ids = new Set(
      Object.values(db.getState().members)
        .filter((member) => member.userId === userId)
        .map((member) => member.tripId),
    );
    return live()
      .filter((trip) => ids.has(trip.id))
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  },

  async get(id) {
    return find(id);
  },

  async findByCode(code) {
    const wanted = code.trim().toUpperCase();
    const trip = live().find((item) => item.inviteCode === wanted);
    return trip ? { trip, members: await localTrips.members(trip.id) } : null;
  },

  async create(userId, { guests, ...input }) {
    const trip: Trip = {
      ...input,
      id: newId(),
      status: statusFor(input.startDate),
      inviteCode: newCode(),
      createdBy: userId,
    };
    const members: MemberRecord[] = [
      { id: newId(), tripId: trip.id, userId, role: 'owner' },
      ...guests.map((guestName) => ({ id: newId(), tripId: trip.id, guestName, role: 'editor' as const })),
    ];
    keepTrip(trip);
    db.setState((state) => ({
      members: { ...state.members, ...Object.fromEntries(members.map((member) => [member.id, member])) },
    }));
    return trip;
  },

  async update(id, changes) {
    const current = find(id);
    return keepTrip({ ...current, ...changes, ...redated(current.status, changes.startDate) });
  },

  async setStatus(id, status) {
    return keepTrip({ ...find(id), status });
  },

  async newInviteCode(id) {
    return keepTrip({ ...find(id), inviteCode: newCode() });
  },

  async remove(id) {
    find(id);
    dropTrip(id);
  },

  async members(tripId) {
    const { members, profiles } = db.getState();
    return Object.values(members)
      .filter((member) => member.tripId === tripId)
      .map((member) => toMember(member, profiles));
  },

  async join(code, userId) {
    const trip = (await localTrips.findByCode(code))?.trip;
    if (!trip) throw new AppError('not-found', 'No trip uses this code.');
    const isMember = Object.values(db.getState().members).some(
      (member) => member.tripId === trip.id && member.userId === userId,
    );
    if (!isMember) {
      const id = newId();
      db.setState((state) => ({
        members: { ...state.members, [id]: { id, tripId: trip.id, userId, role: 'editor' } },
      }));
    }
    return trip;
  },

  async addGuest(tripId, name) {
    const record: MemberRecord = { id: newId(), tripId, guestName: name.trim(), role: 'editor' };
    db.setState((state) => ({ members: { ...state.members, [record.id]: record } }));
    return toMember(record, db.getState().profiles);
  },

  async setRole(_tripId, memberId, role) {
    db.setState((state) => {
      const member = state.members[memberId];
      if (!member) throw new AppError('not-found', 'Member not found.');
      return { members: { ...state.members, [memberId]: { ...member, role } } };
    });
  },

  async removeMember(_tripId, memberId) {
    db.setState((state) => ({ members: without(state.members, (member) => member.id !== memberId) }));
  },
};

export const keepMembers = (tripId: string, members: Member[]) =>
  db.setState((state) => ({
    members: {
      ...without(state.members, (member) => member.tripId !== tripId),
      ...Object.fromEntries(
        members.map((member) => [
          member.id,
          {
            id: member.id,
            tripId: member.tripId,
            userId: member.userId,
            role: member.role,
            guestName: member.name,
          },
        ]),
      ),
    },
  }));

export function dropTrip(id: string) {
  db.setState((state) => {
    const other = <T extends { tripId: string }>(item: T) => item.tripId !== id;
    const sessions = Object.values(state.sessions).filter((session) => session.tripId === id);
    const expenses = new Set(
      Object.values(state.expenses)
        .filter((expense) => !other(expense))
        .map((e) => e.id),
    );
    return {
      trips: without(state.trips, (trip) => trip.id !== id),
      members: without(state.members, other),
      days: without(state.days, other),
      stops: without(state.stops, other),
      expenses: without(state.expenses, other),
      shares: without(state.shares, (share) => !expenses.has(share.expenseId)),
      settlements: without(state.settlements, other),
      budgets: without(state.budgets, other),
      sessions: without(state.sessions, other),
      tracks: Object.fromEntries(
        Object.entries(state.tracks).filter(([key]) => !sessions.some((session) => session.id === key)),
      ),
      checkIns: without(state.checkIns, other),
      photos: without(state.photos, other),
    };
  });
}
