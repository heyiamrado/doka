import type { Photo } from '@/features/journey/domain/types';
import type { Place } from '@/features/planning/domain/types';
import type { Star } from '@/features/places/domain/types';

const commons = 'https://upload.wikimedia.org/wikipedia/commons';

type Row = [
  id: string,
  userId: string,
  placeId: string,
  uri: string,
  height: number,
  day: number,
  time: string,
  caption: string,
  tripId?: string,
  stopId?: string,
];

const rows: Row[] = [
  [
    'bokor-church',
    'user-lena',
    'place-bokor',
    `${commons}/thumb/f/fb/Bokor_Church_2020_-_2.jpg/960px-Bokor_Church_2020_-_2.jpg`,
    720,
    -12,
    '10:20',
    'The old church, alone in the clouds',
  ],
  [
    'bokor-palace',
    'user-arun',
    'place-bokor',
    `${commons}/thumb/5/55/Black_Palace_1.jpg/960px-Black_Palace_1.jpg`,
    720,
    -30,
    '15:05',
    'Black Palace on a misty afternoon',
  ],
  [
    'bokor-inside',
    'user-sofia',
    'place-bokor',
    `${commons}/thumb/8/89/Black_Palace_3.jpg/960px-Black_Palace_3.jpg`,
    720,
    -45,
    '11:40',
    'Wind through every window',
  ],
  [
    'bokor-tower',
    'user-dara',
    'place-bokor',
    `${commons}/thumb/e/e4/Bokor_Church_2020_-_4.jpg/960px-Bokor_Church_2020_-_4.jpg`,
    720,
    -90,
    '09:15',
    'Worth the ride up',
  ],
  [
    'kep-crab',
    'user-sofia',
    'place-crabmarket',
    `${commons}/thumb/d/de/Krong_Kep_Blue_Crab_Statue.jpg/960px-Krong_Kep_Blue_Crab_Statue.jpg`,
    640,
    -20,
    '17:30',
    'Say hi to the big blue crab',
  ],
  [
    'pepper-vines',
    'user-arun',
    'place-plantation',
    `${commons}/8/87/%E1%9E%9A%E1%9E%84%E1%9E%98%E1%9F%92%E1%9E%9A%E1%9F%81%E1%9E%85%E1%9E%8A%E1%9F%82%E1%9E%9B%E1%9E%82%E1%9F%81%E1%9E%94%E1%9F%84%E1%9F%87%E1%9E%94%E1%9E%84%E1%9F%8B%E1%9E%85%E1%9F%84%E1%9E%9B.jpg`,
    714,
    -8,
    '08:50',
    'Old pepper vines on the road to the farm',
  ],
  [
    'market-bread',
    'user-mina',
    'place-oldmarket',
    `${commons}/thumb/7/70/Baguettes_in_Kampot.jpg/960px-Baguettes_in_Kampot.jpg`,
    720,
    -1,
    '11:45',
    'Best baguette in town',
    'trip-kampot',
    'stop-kampot-2',
  ],
];

const tripRows: Row[] = [
  [
    'kampot-clouds',
    'user-jane',
    'place-bokor',
    `${commons}/thumb/f/fb/Bokor_Church_2020_-_2.jpg/960px-Bokor_Church_2020_-_2.jpg`,
    720,
    -1,
    '10:30',
    'Clouds rolling over Bokor',
    'trip-kampot',
  ],
  [
    'kampot-crab',
    'user-dara',
    'place-crabmarket',
    `${commons}/thumb/d/de/Krong_Kep_Blue_Crab_Statue.jpg/960px-Krong_Kep_Blue_Crab_Statue.jpg`,
    640,
    -1,
    '17:40',
    'Sunset with the big crab',
    'trip-kampot',
  ],
  [
    'kampot-pepper',
    'user-dara',
    'place-plantation',
    `${commons}/8/87/%E1%9E%9A%E1%9E%84%E1%9E%98%E1%9F%92%E1%9E%9A%E1%9F%81%E1%9E%85%E1%9E%8A%E1%9F%82%E1%9E%9B%E1%9E%82%E1%9F%81%E1%9E%94%E1%9F%84%E1%9F%87%E1%9E%94%E1%9E%84%E1%9F%8B%E1%9E%85%E1%9F%84%E1%9E%9B.jpg`,
    714,
    0,
    '08:20',
    'Pepper farm before breakfast',
    'trip-kampot',
  ],
];

const starRows: [userId: string, placeId: string][] = [
  ['user-lena', 'place-bokor'],
  ['user-arun', 'place-bokor'],
  ['user-sofia', 'place-bokor'],
  ['user-dara', 'place-bokor'],
  ['user-sofia', 'place-crabmarket'],
  ['user-arun', 'place-plantation'],
  ['user-mina', 'place-bridge'],
  ['user-lena', 'place-bridge'],
  ['user-mina', 'place-oldmarket'],
];

export function createMoments(at: (day: number, time: string) => string, places: Record<string, Place>) {
  const photo =
    (isPublic: boolean) =>
    ([id, userId, placeId, uri, height, day, time, caption, tripId, stopId]: Row): Photo => ({
      id: `photo-${id}`,
      tripId: tripId ?? `trip-${userId}`,
      userId,
      stopId,
      placeId,
      isPublic,
      takenAt: at(day, time),
      uri,
      width: 960,
      height,
      caption,
      lat: places[placeId]?.lat ?? 0,
      lng: places[placeId]?.lng ?? 0,
    });
  const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
  const story = tripRows.map((row, index) => ({ ...photo(false)(row), takenAt: hoursAgo(2 + index * 3.5) }));
  const photos = [...rows.map(photo(true)), ...story];
  const stars: Star[] = starRows.map(([userId, placeId], index) => ({
    id: `${userId}:${placeId}`,
    userId,
    placeId,
    at: at(-index - 2, '12:00'),
  }));
  return { photos, stars };
}
