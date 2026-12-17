export type Category = 'landmark' | 'museum' | 'nature' | 'viewpoint' | 'food' | 'shopping' | 'other';

export type Near = { lat: number; lng: number; countries?: string[] };

export type Suggestion = {
  id: string;
  name: string;
  address: string;
  distance?: number;
  lat?: number;
  lng?: number;
};

export type Extra = {
  address?: string;
  province?: string;
  country?: string;
  phone?: string;
  website?: string;
  hours?: string[];
  tags?: string[];
};

export type Found = { name: string; city: string; category: Category; lat: number; lng: number } & Extra;

export type Provider = {
  search(input: string, session?: string, near?: Near): Promise<Suggestion[]>;
  details(id: string, session?: string): Promise<Found>;
  nearby(spot: Near, radius: number): Promise<Suggestion[]>;
};

const kinds: [Category, string[]][] = [
  ['museum', ['museum', 'art_gallery']],
  ['viewpoint', ['observation_deck', 'scenic_panoramic_view']],
  [
    'nature',
    [
      'park',
      'national_park',
      'state_park',
      'beach',
      'hiking_area',
      'garden',
      'botanical_garden',
      'zoo',
      'park_recreation_area',
      'mountain_peak',
    ],
  ],
  [
    'food',
    ['restaurant', 'cafe', 'coffee_shop', 'bakery', 'bar', 'food_court', 'meal_takeaway', 'food', 'cafe_pub'],
  ],
  ['shopping', ['shopping_mall', 'market', 'store', 'supermarket', 'shop', 'shopping_center']],
  [
    'landmark',
    [
      'tourist_attraction',
      'important_tourist_attraction',
      'historical_landmark',
      'historical_place',
      'cultural_landmark',
      'monument',
      'place_of_worship',
      'buddhist_temple',
      'hindu_temple',
      'church',
      'mosque',
    ],
  ],
];

const kindOf = (type: string) => {
  const name = type.toLowerCase();
  if (name.endsWith('_restaurant')) return 'food';
  if (name.endsWith('_store')) return 'shopping';
  return kinds.find(([, types]) => types.includes(name))?.[0];
};

export const categoryOf = (types: string[]): Category =>
  types.map(kindOf).find((kind) => kind !== undefined) ?? 'other';
