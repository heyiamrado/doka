import { formatDistance, formatDuration } from './units';

describe('units', () => {
  it('formats distance', () => {
    expect(formatDistance(850)).toBe('850 m');
    expect(formatDistance(3420)).toBe('3.4 km');
    expect(formatDistance(12600)).toBe('13 km');
  });

  it('formats duration', () => {
    expect(formatDuration(720)).toBe('12 min');
    expect(formatDuration(5100)).toBe('1h 25m');
    expect(formatDuration(7200)).toBe('2h');
  });
});
