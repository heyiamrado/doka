import { activeSeconds, legFor, splitLegs } from './legs';
import type { CheckIn, TrackPoint } from './types';

const point = (lat: number, minute: number, gap?: boolean): TrackPoint => ({
  lat,
  lng: 139.7,
  at: `2026-12-13T09:${String(minute).padStart(2, '0')}:00.000Z`,
  gap,
});

const checkIn = (placeId: string, minute: number): CheckIn => ({
  id: placeId,
  tripId: 't',
  userId: 'u',
  sessionId: 's',
  placeId,
  at: `2026-12-13T09:${String(minute).padStart(2, '0')}:30.000Z`,
  points: [],
});

const points = [
  point(35.7, 0),
  point(35.701, 1),
  point(35.702, 2),
  point(35.703, 10, true),
  point(35.704, 11),
];

describe('splitLegs', () => {
  it('splits the route at each check-in and joins legs end to start', () => {
    const legs = splitLegs('s', points, [checkIn('temple', 1)]);
    expect(legs).toHaveLength(2);
    expect(legs[0]).toMatchObject({ id: 's:0', to: 'temple', from: undefined });
    expect(legs[1]).toMatchObject({ from: 'temple', to: undefined });
    expect(legs[1]?.segments[0]?.[0]).toMatchObject({ lat: 35.701 });
  });

  it('keeps a pause as a separate segment and skips it in distance and time', () => {
    const [leg] = splitLegs('s', points, []);
    expect(leg?.segments).toHaveLength(2);
    expect(leg?.distance).toBeGreaterThan(300);
    expect(leg?.distance).toBeLessThan(400);
    expect(activeSeconds(points)).toBe(180);
  });

  it('returns nothing for an empty route', () => {
    expect(splitLegs('s', [], [])).toEqual([]);
  });
});

describe('legFor', () => {
  const legs = splitLegs('s', points, [checkIn('temple', 1)]);

  it('picks the leg whose time span holds the photo', () => {
    expect(legFor(legs, '2026-12-13T09:00:30.000Z')?.index).toBe(0);
    expect(legFor(legs, '2026-12-13T09:10:30.000Z')?.index).toBe(1);
  });

  it('falls back to the first or last leg', () => {
    expect(legFor(legs, '2026-12-13T08:00:00.000Z')?.index).toBe(0);
    expect(legFor(legs, '2026-12-13T12:00:00.000Z')?.index).toBe(1);
    expect(legFor([], '2026-12-13T12:00:00.000Z')).toBeUndefined();
  });
});
