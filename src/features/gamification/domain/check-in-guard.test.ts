import { blockReason } from './check-in-guard';

const now = Date.parse('2026-12-14T10:00:00Z');

describe('blockReason', () => {
  it('lets a check-in through inside the radius', () => {
    expect(blockReason({ isTripActive: true, distance: 80, radius: 150, now })).toBeUndefined();
  });

  it('explains every block', () => {
    expect(blockReason({ isTripActive: false, distance: 80, radius: 150, now })).toBe('trip_not_active');
    expect(blockReason({ isTripActive: true, radius: 150, now })).toBe('no_position');
    expect(blockReason({ isTripActive: true, distance: 320, radius: 150, now })).toBe('too_far');
    expect(
      blockReason({ isTripActive: true, distance: 20, radius: 150, lastAt: '2026-12-14T08:00:00Z', now }),
    ).toBe('duplicate');
  });

  it('allows the same place again after six hours', () => {
    expect(
      blockReason({ isTripActive: true, distance: 20, radius: 150, lastAt: '2026-12-14T03:00:00Z', now }),
    ).toBeUndefined();
  });
});
