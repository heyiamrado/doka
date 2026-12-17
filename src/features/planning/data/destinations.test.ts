import { findDestination, nearestCity } from './destinations';

describe('findDestination', () => {
  it('reads the city from a trip destination', () => {
    expect(findDestination('Kampot, Cambodia')?.lat).toBe(10.6104);
    expect(findDestination('kampot')?.city).toBe('Kampot');
    expect(findDestination('Kep, Cambodia')).toBeUndefined();
  });
});

describe('nearestCity', () => {
  it('finds the closest known city', () => {
    expect(nearestCity({ lat: 11.57, lng: 104.92 }).city).toBe('Phnom Penh');
    expect(nearestCity({ lat: 10.61, lng: 104.18 }).city).toBe('Kampot');
  });
});
