import { nearestCity } from './destinations';

describe('nearestCity', () => {
  it('finds the closest known city', () => {
    expect(nearestCity({ lat: 11.57, lng: 104.92 }).city).toBe('Phnom Penh');
    expect(nearestCity({ lat: 10.61, lng: 104.18 }).city).toBe('Kampot');
  });
});
