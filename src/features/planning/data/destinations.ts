import { getDistance } from 'geolib';

export type Destination = { city: string; country: string; currency: string; lat: number; lng: number };

export const destinations: Destination[] = [
  { city: 'Tokyo', country: 'Japan', currency: 'JPY', lat: 35.6762, lng: 139.6503 },
  { city: 'Kyoto', country: 'Japan', currency: 'JPY', lat: 35.0116, lng: 135.7681 },
  { city: 'Seoul', country: 'South Korea', currency: 'KRW', lat: 37.5665, lng: 126.978 },
  { city: 'Bangkok', country: 'Thailand', currency: 'THB', lat: 13.7563, lng: 100.5018 },
  { city: 'Chiang Mai', country: 'Thailand', currency: 'THB', lat: 18.7883, lng: 98.9853 },
  { city: 'Kampot', country: 'Cambodia', currency: 'USD', lat: 10.6104, lng: 104.1815 },
  { city: 'Siem Reap', country: 'Cambodia', currency: 'USD', lat: 13.3633, lng: 103.8564 },
  { city: 'Phnom Penh', country: 'Cambodia', currency: 'USD', lat: 11.5564, lng: 104.9282 },
  { city: 'Bali', country: 'Indonesia', currency: 'IDR', lat: -8.4095, lng: 115.1889 },
  { city: 'Singapore', country: 'Singapore', currency: 'SGD', lat: 1.3521, lng: 103.8198 },
  { city: 'Hanoi', country: 'Vietnam', currency: 'VND', lat: 21.0278, lng: 105.8342 },
  { city: 'Paris', country: 'France', currency: 'EUR', lat: 48.8566, lng: 2.3522 },
  { city: 'Lisbon', country: 'Portugal', currency: 'EUR', lat: 38.7223, lng: -9.1393 },
  { city: 'Barcelona', country: 'Spain', currency: 'EUR', lat: 41.3874, lng: 2.1686 },
  { city: 'Rome', country: 'Italy', currency: 'EUR', lat: 41.9028, lng: 12.4964 },
  { city: 'London', country: 'United Kingdom', currency: 'GBP', lat: 51.5072, lng: -0.1276 },
  { city: 'New York', country: 'United States', currency: 'USD', lat: 40.7128, lng: -74.006 },
  { city: 'Sydney', country: 'Australia', currency: 'AUD', lat: -33.8688, lng: 151.2093 },
];

export { currencies } from '@/domain/currencies';

export const searchDestinations = (query: string) => {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return destinations.slice(0, 8);
  return destinations
    .filter((item) => `${item.city} ${item.country}`.toLowerCase().includes(wanted))
    .slice(0, 8);
};

export const findDestination = (text: string) => {
  const city = text.split(',')[0]?.trim().toLowerCase();
  return destinations.find((item) => item.city.toLowerCase() === city);
};

export const nearestCity = (point: { lat: number; lng: number }) =>
  destinations.reduce((best, item) => (getDistance(point, item) < getDistance(point, best) ? item : best));
