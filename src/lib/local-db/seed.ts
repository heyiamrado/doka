import { generateNKeysBetween } from 'fractional-indexing';

import type { Profile } from '@/features/auth/types';
import type { Day, Member, Place, Stop, Trip, Visit } from '@/features/planning/domain/types';

import type { CheckIn, DaySession, Photo, TrackPoint } from '@/features/journey/domain/types';
import type { Star } from '@/features/places/domain/types';
import type { BudgetCategory, Expense, Settlement, Share } from '@/features/money/domain/types';

import { createMoments } from './moments';
import { createJourney } from './journey';
import { createMoney } from './money';
import { places } from './places';

export type MemberRecord = Omit<Member, 'name' | 'photo'> & { guestName?: string };

export type Tables = {
  profiles: Record<string, Profile>;
  trips: Record<string, Trip>;
  members: Record<string, MemberRecord>;
  days: Record<string, Day>;
  places: Record<string, Place>;
  stops: Record<string, Stop>;
  expenses: Record<string, Expense>;
  shares: Record<string, Share>;
  settlements: Record<string, Settlement>;
  budgets: Record<string, BudgetCategory>;
  sessions: Record<string, DaySession>;
  tracks: Record<string, TrackPoint[]>;
  checkIns: Record<string, CheckIn>;
  photos: Record<string, Photo>;
  stars: Record<string, Star>;
};

export const demoUserId = 'user-jane';

const byId = <T extends { id: string }>(items: T[]) =>
  Object.fromEntries(items.map((item) => [item.id, item]));

export const isoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const shift = (today: Date, days: number) =>
  isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));

const tripDays = (tripId: string, today: Date, from: number, count: number): Day[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `${tripId}-day-${index + 1}`,
    tripId,
    date: shift(today, from + index),
  }));

const profiles: Profile[] = [
  {
    id: demoUserId,
    name: 'Jane Traveler',
    email: 'jane@example.com',
    homeCurrency: 'USD',
    username: 'jane.traveler',
  },
  { id: 'user-dara', name: 'Sok Dara', email: 'dara@example.com', homeCurrency: 'KHR', username: 'sokdara' },
  {
    id: 'user-mina',
    name: 'Mina Park',
    email: 'mina@example.com',
    homeCurrency: 'KRW',
    username: 'mina.park',
  },
  {
    id: 'user-lena',
    name: 'Lena Hoffmann',
    email: 'lena@example.com',
    homeCurrency: 'EUR',
    username: 'lena.h',
  },
  { id: 'user-arun', name: 'Arun Mehta', email: 'arun@example.com', homeCurrency: 'INR', username: 'arun.m' },
  {
    id: 'user-sofia',
    name: 'Sofia Reyes',
    email: 'sofia@example.com',
    homeCurrency: 'USD',
    username: 'sofia.reyes',
  },
];

const plan: [trip: string, day: number, placeId: string, time: string, expectedCost: number][] = [
  ['kampot', 1, 'place-durian', '09:00', 0],
  ['kampot', 1, 'place-oldmarket', '11:30', 1500],
  ['kampot', 1, 'place-museum', '15:00', 300],
  ['kampot', 2, 'place-bridge', '08:30', 0],
  ['kampot', 2, 'place-epicarts', '11:00', 1200],
  ['kampot', 2, 'place-riverside', '17:30', 800],
  ['kampot', 3, 'place-bokor', '09:30', 0],
  ['kampot', 3, 'place-sampovpram', '11:30', 0],
  ['kampot', 3, 'place-popokvil', '14:00', 500],
  ['kampot', 4, 'place-saltfields', '09:00', 1000],
  ['kampot', 4, 'place-plantation', '13:00', 1500],
  ['kampot', 5, 'place-crabmarket', '12:00', 2500],
  ['paris', 1, 'place-louvre', '09:30', 2200],
  ['paris', 1, 'place-tuileries', '13:00', 0],
  ['paris', 1, 'place-angelina', '15:30', 1800],
  ['paris', 2, 'place-eiffel', '10:00', 2900],
  ['paris', 2, 'place-trocadero', '12:30', 0],
];

export function createSeed(today = new Date()): Tables {
  const trips: Trip[] = [
    {
      id: 'trip-kampot',
      name: 'Kampot by the river',
      destination: 'Kampot, Cambodia',
      origin: { name: 'Phnom Penh', lat: 11.5564, lng: 104.9282 },
      startDate: shift(today, -1),
      endDate: shift(today, 3),
      currency: 'USD',
      status: 'active',
      inviteCode: 'KPT27ARVR4',
      budget: 150000,
      createdBy: demoUserId,
    },
    {
      id: 'trip-paris',
      name: 'Paris in spring',
      destination: 'Paris, France',
      startDate: shift(today, 60),
      endDate: shift(today, 65),
      currency: 'EUR',
      status: 'planning',
      inviteCode: 'PRS4LVSEN8',
      createdBy: demoUserId,
    },
    {
      id: 'trip-bali',
      name: 'Bali getaway',
      destination: 'Bali, Indonesia',
      startDate: shift(today, -90),
      endDate: shift(today, -87),
      currency: 'IDR',
      status: 'completed',
      inviteCode: 'BALUBUD3SK',
      budget: 800000000,
      createdBy: demoUserId,
    },
    {
      id: 'trip-seoul',
      name: 'Seoul food tour',
      destination: 'Seoul, South Korea',
      startDate: shift(today, 30),
      endDate: shift(today, 33),
      currency: 'KRW',
      status: 'planning',
      inviteCode: 'SEOULHAN26',
      budget: 1500000,
      createdBy: 'user-mina',
    },
  ];

  const members: MemberRecord[] = [
    { id: 'member-kampot-jane', tripId: 'trip-kampot', userId: demoUserId, role: 'owner' },
    { id: 'member-kampot-dara', tripId: 'trip-kampot', userId: 'user-dara', role: 'editor' },
    { id: 'member-kampot-mina', tripId: 'trip-kampot', userId: 'user-mina', role: 'editor' },
    { id: 'member-paris-jane', tripId: 'trip-paris', userId: demoUserId, role: 'owner' },
    { id: 'member-paris-leo', tripId: 'trip-paris', guestName: 'Leo', role: 'editor' },
    { id: 'member-bali-jane', tripId: 'trip-bali', userId: demoUserId, role: 'owner' },
    { id: 'member-bali-dara', tripId: 'trip-bali', userId: 'user-dara', role: 'editor' },
    { id: 'member-seoul-mina', tripId: 'trip-seoul', userId: 'user-mina', role: 'owner' },
    { id: 'member-seoul-dara', tripId: 'trip-seoul', userId: 'user-dara', role: 'editor' },
  ];

  const days = [
    ...tripDays('trip-kampot', today, -1, 5),
    ...tripDays('trip-paris', today, 60, 6),
    ...tripDays('trip-bali', today, -90, 4),
    ...tripDays('trip-seoul', today, 30, 4),
  ];

  const visits: Record<string, Visit> = {
    'stop-kampot-1': 'arrived',
    'stop-kampot-2': 'arrived',
    'stop-kampot-3': 'skipped',
    'stop-kampot-4': 'arrived',
  };
  const positions = generateNKeysBetween(null, null, plan.length);
  const stops: Stop[] = plan.map(([trip, day, placeId, time, expectedCost], index) => ({
    id: `stop-${trip}-${index + 1}`,
    tripId: `trip-${trip}`,
    dayId: `trip-${trip}-day-${day}`,
    placeId,
    position: positions[index] ?? 'a0',
    time,
    expectedCost,
    visit: visits[`stop-${trip}-${index + 1}`],
  }));

  const money = createMoney((day) => shift(today, day - 2));
  const moments = createMoments((day, time) => `${shift(today, day)}T${time}:00`, byId(places));
  const journey = createJourney(shift(today, -1), byId(places), demoUserId, shift(today, -87));

  return {
    profiles: byId(profiles),
    trips: byId(trips),
    members: byId(members),
    days: byId(days),
    places: byId(places),
    stops: byId(stops),
    expenses: byId(money.expenses),
    shares: byId(money.shares),
    settlements: byId(money.settlements),
    budgets: byId(money.budgets),
    sessions: byId(journey.sessions),
    tracks: journey.tracks,
    checkIns: byId(journey.checkIns),
    photos: byId(moments.photos),
    stars: byId(moments.stars),
  };
}
