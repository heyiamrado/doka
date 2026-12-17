import { getDistance } from 'geolib';

export type DestinationKind = 'country' | 'province' | 'city';

export type Destination = {
  id: string;
  kind: DestinationKind;
  name: string;
  label: string;
  country: string;
  code: string;
  flag: string;
  currency: string;
  lat: number;
  lng: number;
  region?: string;
  provinceId?: string;
};

const city = (
  id: string,
  name: string,
  country: string,
  code: string,
  flag: string,
  currency: string,
  lat: number,
  lng: number,
): Destination => ({
  id,
  kind: 'city',
  name,
  label: `${name}, ${country}`,
  country,
  code,
  flag,
  currency,
  lat,
  lng,
  provinceId: id.split('-').slice(0, 2).join('-'),
});

export const destinations: Destination[] = [
  city('KH-7-Kampot', 'Kampot', 'Cambodia', 'KH', '🇰🇭', 'USD', 10.6104, 104.1815),
  city('KH-17-Siem Reap', 'Siem Reap', 'Cambodia', 'KH', '🇰🇭', 'USD', 13.3633, 103.8564),
  city('KH-12-Phnom Penh', 'Phnom Penh', 'Cambodia', 'KH', '🇰🇭', 'USD', 11.5564, 104.9282),
  city('JP-13-Tokyo', 'Tokyo', 'Japan', 'JP', '🇯🇵', 'JPY', 35.6762, 139.6503),
  city('JP-26-Kyoto', 'Kyoto', 'Japan', 'JP', '🇯🇵', 'JPY', 35.0116, 135.7681),
  city('KR-11-Seoul', 'Seoul', 'South Korea', 'KR', '🇰🇷', 'KRW', 37.5665, 126.978),
  city('TH-10-Bangkok', 'Bangkok', 'Thailand', 'TH', '🇹🇭', 'THB', 13.7563, 100.5018),
  city('TH-50-Chiang Mai', 'Chiang Mai', 'Thailand', 'TH', '🇹🇭', 'THB', 18.7883, 98.9853),
  city('ID-BA-Bali', 'Bali', 'Indonesia', 'ID', '🇮🇩', 'IDR', -8.4095, 115.1889),
  city('SG-01-Singapore', 'Singapore', 'Singapore', 'SG', '🇸🇬', 'SGD', 1.3521, 103.8198),
  city('VN-HN-Hanoi', 'Hanoi', 'Vietnam', 'VN', '🇻🇳', 'VND', 21.0278, 105.8342),
  city('FR-IDF-Paris', 'Paris', 'France', 'FR', '🇫🇷', 'EUR', 48.8566, 2.3522),
  city('PT-11-Lisbon', 'Lisbon', 'Portugal', 'PT', '🇵🇹', 'EUR', 38.7223, -9.1393),
  city('ES-CT-Barcelona', 'Barcelona', 'Spain', 'ES', '🇪🇸', 'EUR', 41.3874, 2.1686),
  city('IT-62-Rome', 'Rome', 'Italy', 'IT', '🇮🇹', 'EUR', 41.9028, 12.4964),
  city('GB-ENG-London', 'London', 'United Kingdom', 'GB', '🇬🇧', 'GBP', 51.5072, -0.1276),
  city('US-NY-New York', 'New York', 'United States', 'US', '🇺🇸', 'USD', 40.7128, -74.006),
  city('AU-NSW-Sydney', 'Sydney', 'Australia', 'AU', '🇦🇺', 'AUD', -33.8688, 151.2093),
];

export { currencies } from '@/domain/currencies';

const plain = (text: string) => text.trim().toLowerCase();

export const searchDestinations = (query: string) => {
  const [head = '', tail = ''] = plain(query)
    .split(',')
    .map((part) => part.trim());
  if (!head) return destinations.slice(0, 8);
  return destinations
    .filter((item) => plain(item.name).includes(head) || plain(item.country).includes(head))
    .filter((item) => !tail || plain(item.country).startsWith(tail))
    .slice(0, 8);
};

export const findDestination = (text: string) => {
  const name = plain(text.split(',')[0] ?? '');
  return destinations.find((item) => plain(item.label) === plain(text) || plain(item.name) === name);
};

export const nearestCity = (point: { lat: number; lng: number }) =>
  destinations.reduce((best, item) => (getDistance(point, item) < getDistance(point, best) ? item : best));
