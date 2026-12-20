import type { Category } from '../categories.js';

export type Tags = Record<string, string>;

type Rule = [Category, string, string[] | '*'];

const rules: Rule[] = [
  [
    'stay',
    'tourism',
    ['hotel', 'guest_house', 'hostel', 'motel', 'resort', 'camp_site', 'chalet', 'apartment'],
  ],
  ['temple', 'amenity', ['place_of_worship']],
  ['museum', 'tourism', ['museum', 'gallery']],
  ['viewpoint', 'tourism', ['viewpoint']],
  ['beach', 'natural', ['beach']],
  ['nature', 'natural', ['peak', 'waterfall', 'cave_entrance', 'volcano']],
  ['nature', 'waterway', ['waterfall']],
  ['nature', 'leisure', ['park', 'nature_reserve', 'garden']],
  ['nature', 'boundary', ['national_park']],
  ['activity', 'tourism', ['theme_park', 'zoo', 'aquarium']],
  ['activity', 'leisure', ['water_park', 'sports_centre', 'golf_course', 'amusement_arcade']],
  ['activity', 'shop', ['massage']],
  ['activity', 'amenity', ['spa']],
  ['landmark', 'historic', '*'],
  ['landmark', 'tourism', ['attraction']],
  ['market', 'amenity', ['marketplace']],
  ['transport', 'amenity', ['bus_station', 'ferry_terminal', 'taxi']],
  ['transport', 'aeroway', ['aerodrome']],
  ['transport', 'railway', ['station']],
  ['fuel', 'amenity', ['fuel', 'charging_station']],
  ['money', 'amenity', ['bank', 'atm', 'bureau_de_change']],
  ['health', 'amenity', ['pharmacy', 'hospital', 'clinic', 'doctors', 'dentist']],
  ['health', 'shop', ['chemist']],
  ['cafe', 'amenity', ['cafe', 'ice_cream']],
  ['cafe', 'shop', ['bakery', 'coffee', 'tea']],
  ['bar', 'amenity', ['bar', 'pub', 'nightclub', 'biergarten']],
  ['food', 'amenity', ['restaurant', 'fast_food', 'food_court']],
  ['shopping', 'shop', '*'],
];

const keys = [...new Set(rules.map(([, key]) => key))];

export const kindOf = (tags: Tags): Category | undefined =>
  rules.find(([, key, values]) => tags[key] && (values === '*' || values.includes(tags[key])))?.[0];

const pick = (tags: Tags, ...names: string[]) =>
  names.map((name) => tags[name]?.trim()).find((value) => value && value.length <= 200);

const site = (value?: string) => {
  if (!value) return undefined;
  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return URL.canParse(url) && url.length <= 300 ? url : undefined;
};

export function placeOf(tags: Tags) {
  const name = pick(tags, 'name:en', 'name', 'brand');
  const category = kindOf(tags);
  if (!name || name.length < 2 || !category) return undefined;
  const street = pick(tags, 'addr:street');
  const hours = pick(tags, 'opening_hours');
  return {
    name: name.slice(0, 100),
    category,
    street: street && [pick(tags, 'addr:housenumber'), street].filter(Boolean).join(' '),
    village: pick(tags, 'addr:village', 'addr:hamlet'),
    commune: pick(tags, 'addr:subdistrict', 'addr:suburb'),
    district: pick(tags, 'addr:district'),
    city: pick(tags, 'addr:city'),
    province: pick(tags, 'addr:province', 'addr:state', 'is_in:province'),
    postcode: pick(tags, 'addr:postcode'),
    phone: pick(tags, 'phone', 'contact:phone')?.split(';')[0]?.trim(),
    website: site(pick(tags, 'website', 'contact:website')),
    hours: hours ? [hours] : undefined,
    tags: keys.flatMap((key) => (tags[key] ? [`${key}=${tags[key]}`] : [])),
  };
}

export type OsmPlace = NonNullable<ReturnType<typeof placeOf>> & { id: string; lat: number; lng: number };
