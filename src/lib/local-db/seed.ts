import type { Profile } from '@/features/auth/types';
import type { Day, Member, Place, Stop, Trip } from '@/features/planning/domain/types';

export type MemberRecord = Omit<Member, 'name'> & { guestName?: string };

export type Tables = {
  profiles: Record<string, Profile>;
  trips: Record<string, Trip>;
  members: Record<string, MemberRecord>;
  days: Record<string, Day>;
  places: Record<string, Place>;
  stops: Record<string, Stop>;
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
  { id: demoUserId, name: 'Jane Traveler', email: 'jane@example.com', homeCurrency: 'USD' },
  { id: 'user-dara', name: 'Sok Dara', email: 'dara@example.com', homeCurrency: 'KHR' },
  { id: 'user-mina', name: 'Mina Park', email: 'mina@example.com', homeCurrency: 'KRW' },
];

const places: Place[] = [
  {
    id: 'place-sensoji',
    name: 'Senso-ji Temple',
    category: 'landmark',
    lat: 35.7148,
    lng: 139.7967,
    radius: 150,
  },
  {
    id: 'place-skytree',
    name: 'Tokyo Skytree',
    category: 'viewpoint',
    lat: 35.7101,
    lng: 139.8107,
    radius: 150,
  },
  { id: 'place-ueno', name: 'Ueno Park', category: 'nature', lat: 35.7156, lng: 139.7745, radius: 250 },
  {
    id: 'place-akiba',
    name: 'Akihabara Electric Town',
    category: 'shopping',
    lat: 35.6984,
    lng: 139.7731,
    radius: 200,
  },
  {
    id: 'place-tsukiji',
    name: 'Tsukiji Outer Market',
    category: 'food',
    lat: 35.6655,
    lng: 139.7707,
    radius: 150,
  },
  {
    id: 'place-teamlab',
    name: 'teamLab Planets',
    category: 'museum',
    lat: 35.6491,
    lng: 139.7898,
    radius: 150,
  },
  {
    id: 'place-shibuya',
    name: 'Shibuya Crossing',
    category: 'landmark',
    lat: 35.6595,
    lng: 139.7005,
    radius: 150,
  },
  { id: 'place-meiji', name: 'Meiji Jingu', category: 'landmark', lat: 35.6764, lng: 139.6993, radius: 250 },
  {
    id: 'place-takeshita',
    name: 'Takeshita Street',
    category: 'shopping',
    lat: 35.6716,
    lng: 139.7031,
    radius: 150,
  },
  { id: 'place-gyoen', name: 'Shinjuku Gyoen', category: 'nature', lat: 35.6852, lng: 139.7101, radius: 300 },
  { id: 'place-omoide', name: 'Omoide Yokocho', category: 'food', lat: 35.6933, lng: 139.6995, radius: 120 },
  { id: 'place-tower', name: 'Tokyo Tower', category: 'viewpoint', lat: 35.6586, lng: 139.7454, radius: 150 },
];

const plan: [day: number, placeId: string, time: string, expectedCost: number][] = [
  [1, 'place-sensoji', '09:00', 0],
  [1, 'place-skytree', '11:30', 3100],
  [1, 'place-ueno', '15:00', 0],
  [2, 'place-tsukiji', '08:30', 4000],
  [2, 'place-teamlab', '11:00', 3800],
  [2, 'place-tower', '17:30', 1200],
  [3, 'place-meiji', '09:30', 0],
  [3, 'place-takeshita', '11:30', 5000],
  [3, 'place-shibuya', '18:00', 0],
  [4, 'place-akiba', '10:00', 8000],
  [4, 'place-gyoen', '14:00', 500],
  [5, 'place-omoide', '19:00', 3500],
];

export function createSeed(today = new Date()): Tables {
  const trips: Trip[] = [
    {
      id: 'trip-tokyo',
      name: 'Tokyo 2027',
      destination: 'Tokyo, Japan',
      startDate: shift(today, -1),
      endDate: shift(today, 3),
      currency: 'JPY',
      status: 'active',
      inviteCode: 'TKY27A',
      budget: 300000,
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
      inviteCode: 'PRS4LV',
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
      inviteCode: 'BAL1SU',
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
      inviteCode: 'SEOUL1',
      budget: 1500000,
      createdBy: 'user-mina',
    },
  ];

  const members: MemberRecord[] = [
    { id: 'member-tokyo-jane', tripId: 'trip-tokyo', userId: demoUserId, role: 'owner' },
    { id: 'member-tokyo-dara', tripId: 'trip-tokyo', userId: 'user-dara', role: 'editor' },
    { id: 'member-tokyo-mina', tripId: 'trip-tokyo', userId: 'user-mina', role: 'editor' },
    { id: 'member-paris-jane', tripId: 'trip-paris', userId: demoUserId, role: 'owner' },
    { id: 'member-paris-leo', tripId: 'trip-paris', guestName: 'Leo', role: 'editor' },
    { id: 'member-bali-jane', tripId: 'trip-bali', userId: demoUserId, role: 'owner' },
    { id: 'member-bali-dara', tripId: 'trip-bali', userId: 'user-dara', role: 'editor' },
    { id: 'member-seoul-mina', tripId: 'trip-seoul', userId: 'user-mina', role: 'owner' },
    { id: 'member-seoul-dara', tripId: 'trip-seoul', userId: 'user-dara', role: 'editor' },
  ];

  const days = [
    ...tripDays('trip-tokyo', today, -1, 5),
    ...tripDays('trip-paris', today, 60, 6),
    ...tripDays('trip-bali', today, -90, 4),
    ...tripDays('trip-seoul', today, 30, 4),
  ];

  const stops: Stop[] = plan.map(([day, placeId, time, expectedCost], index) => ({
    id: `stop-tokyo-${index + 1}`,
    tripId: 'trip-tokyo',
    dayId: `trip-tokyo-day-${day}`,
    placeId,
    position: `a${index}`,
    time,
    expectedCost,
  }));

  return {
    profiles: byId(profiles),
    trips: byId(trips),
    members: byId(members),
    days: byId(days),
    places: byId(places),
    stops: byId(stops),
  };
}
