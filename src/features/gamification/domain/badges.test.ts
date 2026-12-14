import type { CheckIn } from '@/features/journey/domain/types';

import { earnedBy } from './badges';

const checkIn = (id: string, at: string, tripId = 'trip-a'): CheckIn => ({
  id,
  tripId,
  userId: 'user-a',
  placeId: `place-${id}`,
  at,
  points: [],
});

const day = (count: number, tripId?: string) =>
  Array.from({ length: count }, (_, index) => checkIn(`c${index}`, `2027-04-10T0${index}:00:00`, tripId));

describe('earnedBy', () => {
  it('gives first steps on the very first check-in', () => {
    expect(earnedBy(checkIn('a', '2027-04-10T09:00:00'), [], [])).toEqual(['first_steps']);
  });

  it('gives day explorer on the fifth check-in of a day, once', () => {
    const fifth = checkIn('e', '2027-04-10T09:30:00');
    expect(earnedBy(fifth, day(4), ['first_steps'])).toEqual(['day_explorer']);
    expect(earnedBy(fifth, day(4), ['first_steps', 'day_explorer'])).toEqual([]);
  });

  it('gives collector on the tenth check-in of a trip', () => {
    const earlier = [
      ...day(5),
      ...day(4).map((item) => ({ ...item, id: `${item.id}b`, at: item.at.replace('10T', '11T') })),
    ];
    expect(earnedBy(checkIn('x', '2027-04-12T09:00:00'), earlier, ['first_steps', 'day_explorer'])).toEqual([
      'trip_collector',
    ]);
  });
});
