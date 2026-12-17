import type { Category } from '../../categories.js';

export type { Category };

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
  ['cafe', ['cafe', 'coffee_shop', 'cafe_pub', 'tea_house', 'bakery', 'cafeteria']],
  ['bar', ['bar', 'pub', 'night_club', 'nightlife', 'wine_bar', 'cocktail_bar', 'bar_and_grill']],
  [
    'stay',
    [
      'lodging',
      'hotel',
      'motel',
      'hotel_motel',
      'hostel',
      'guest_house',
      'resort_hotel',
      'bed_and_breakfast',
      'campground',
      'camping_ground',
    ],
  ],
  [
    'temple',
    ['place_of_worship', 'buddhist_temple', 'hindu_temple', 'church', 'mosque', 'synagogue', 'shrine'],
  ],
  ['museum', ['museum', 'art_gallery']],
  ['viewpoint', ['observation_deck', 'scenic_panoramic_view']],
  ['beach', ['beach']],
  [
    'nature',
    [
      'park',
      'national_park',
      'state_park',
      'hiking_area',
      'garden',
      'botanical_garden',
      'park_recreation_area',
      'mountain_peak',
      'zoos_arboreta_botanical_garden',
      'waterfall',
    ],
  ],
  [
    'activity',
    [
      'spa',
      'amusement_park',
      'water_park',
      'zoo',
      'aquarium',
      'gym',
      'golf_course',
      'sports_center',
      'leisure_center',
      'tour_agency',
      'casino',
    ],
  ],
  ['market', ['market', 'farmers_market', 'night_market']],
  [
    'transport',
    [
      'bus_station',
      'train_station',
      'railway_station',
      'transit_station',
      'airport',
      'ferry_terminal',
      'taxi_stand',
      'public_transport_stop',
    ],
  ],
  ['fuel', ['gas_station', 'petrol_station', 'electric_vehicle_charging_station']],
  ['money', ['atm', 'bank', 'currency_exchange', 'money_exchange']],
  ['health', ['pharmacy', 'drugstore', 'hospital', 'hospital_polyclinic', 'doctor', 'clinic', 'dentist']],
  ['food', ['restaurant', 'food_court', 'meal_takeaway', 'food', 'fast_food']],
  ['shopping', ['shopping_mall', 'store', 'supermarket', 'shop', 'shopping_center', 'convenience_store']],
  [
    'landmark',
    [
      'tourist_attraction',
      'important_tourist_attraction',
      'historical_landmark',
      'historical_place',
      'cultural_landmark',
      'monument',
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
