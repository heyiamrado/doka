export type Destination = { city: string; country: string; currency: string };

export const destinations: Destination[] = [
  { city: 'Tokyo', country: 'Japan', currency: 'JPY' },
  { city: 'Kyoto', country: 'Japan', currency: 'JPY' },
  { city: 'Seoul', country: 'South Korea', currency: 'KRW' },
  { city: 'Bangkok', country: 'Thailand', currency: 'THB' },
  { city: 'Chiang Mai', country: 'Thailand', currency: 'THB' },
  { city: 'Kampot', country: 'Cambodia', currency: 'USD' },
  { city: 'Siem Reap', country: 'Cambodia', currency: 'USD' },
  { city: 'Phnom Penh', country: 'Cambodia', currency: 'USD' },
  { city: 'Bali', country: 'Indonesia', currency: 'IDR' },
  { city: 'Singapore', country: 'Singapore', currency: 'SGD' },
  { city: 'Hanoi', country: 'Vietnam', currency: 'VND' },
  { city: 'Paris', country: 'France', currency: 'EUR' },
  { city: 'Lisbon', country: 'Portugal', currency: 'EUR' },
  { city: 'Barcelona', country: 'Spain', currency: 'EUR' },
  { city: 'Rome', country: 'Italy', currency: 'EUR' },
  { city: 'London', country: 'United Kingdom', currency: 'GBP' },
  { city: 'New York', country: 'United States', currency: 'USD' },
  { city: 'Sydney', country: 'Australia', currency: 'AUD' },
];

export { currencies } from '@/domain/currencies';

export const searchDestinations = (query: string) => {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return destinations.slice(0, 8);
  return destinations
    .filter((item) => `${item.city} ${item.country}`.toLowerCase().includes(wanted))
    .slice(0, 8);
};
