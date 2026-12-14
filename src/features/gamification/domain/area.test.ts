import { places } from '@/lib/local-db/places';

import { areaCity } from './area';

describe('areaCity', () => {
  it('uses the city you are in', () => {
    expect(areaCity(places, 'Kampot, Cambodia', { lat: 11.565, lng: 104.928 })).toBe('Phnom Penh');
    expect(areaCity(places, 'Kampot, Cambodia', { lat: 10.612, lng: 104.18 })).toBe('Kampot');
  });

  it('falls back to the trip destination when far from known places', () => {
    expect(areaCity(places, 'Kampot, Cambodia', { lat: 51.5, lng: -0.12 })).toBe('Kampot');
    expect(areaCity(places, 'Paris, France')).toBe('Paris');
  });
});
