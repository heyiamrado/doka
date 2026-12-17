import { findDestination, nearestCity, searchDestinations } from './destinations';

describe('findDestination', () => {
  it('reads a saved trip destination', () => {
    expect(findDestination('Kampot, Cambodia')?.lat).toBe(10.6104);
    expect(findDestination('kampot')?.name).toBe('Kampot');
    expect(findDestination('Kep, Cambodia')).toBeUndefined();
  });
});

describe('searchDestinations', () => {
  it('matches by place or country and narrows by the part after the comma', () => {
    expect(searchDestinations('cambodia').map((item) => item.name)).toEqual([
      'Kampot',
      'Siem Reap',
      'Phnom Penh',
    ]);
    expect(searchDestinations('Paris, France').map((item) => item.id)).toEqual(['FR-IDF-Paris']);
    expect(searchDestinations('Paris, Japan')).toEqual([]);
  });
});

describe('nearestCity', () => {
  it('finds the closest known city', () => {
    expect(nearestCity({ lat: 11.57, lng: 104.92 }).name).toBe('Phnom Penh');
    expect(nearestCity({ lat: 10.61, lng: 104.18 }).name).toBe('Kampot');
  });
});
