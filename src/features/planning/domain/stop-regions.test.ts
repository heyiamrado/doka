import { readRegion, regionId, stopRegions } from './stop-regions';
import type { Day, Place, Stop, Trip } from './types';

const trip: Trip = {
  id: 't1',
  name: 'Kampot',
  destination: 'Kampot',
  startDate: '2026-12-20',
  endDate: '2026-12-23',
  currency: 'USD',
  status: 'active',
  createdBy: 'u1',
};
const days: Day[] = [
  { id: 'd1', tripId: 't1', date: '2026-12-20' },
  { id: 'd2', tripId: 't1', date: '2026-12-21' },
];
const place = (id: string, radius: number): Place => ({
  id,
  name: `Place | ${id}`,
  city: 'Kampot',
  category: 'cafe',
  lat: 10.6,
  lng: 104.18,
  radius,
});
const places = [place('p1', 60), place('p2', 250), place('p3', 80)];
const stop = (id: string, dayId: string, placeId: string, visit?: Stop['visit']): Stop => ({
  id,
  tripId: 't1',
  dayId,
  placeId,
  position: id,
  expectedCost: 0,
  visit,
});

describe('stopRegions', () => {
  const stops = [
    stop('s1', 'd2', 'p1'),
    stop('s2', 'd2', 'p2'),
    stop('s3', 'd2', 'p3', 'arrived'),
    stop('s4', 'd1', 'p1'),
    stop('s5', 'd2', 'missing'),
  ];

  it("watches today's stops not yet reached, at least 100 m wide", () => {
    expect(stopRegions(trip, days, stops, places, '2026-12-21')).toEqual([
      { identifier: 't1|s1|Place | p1', latitude: 10.6, longitude: 104.18, radius: 100 },
      { identifier: 't1|s2|Place | p2', latitude: 10.6, longitude: 104.18, radius: 250 },
    ]);
  });

  it('watches nothing when the trip is not active or has no day today', () => {
    expect(stopRegions({ ...trip, status: 'planning' }, days, stops, places, '2026-12-21')).toEqual([]);
    expect(stopRegions(trip, days, stops, places, '2026-12-25')).toEqual([]);
  });
});

describe('readRegion', () => {
  it('reads back names that contain the separator', () => {
    expect(readRegion(regionId('t1', 's1', 'Cafe | Bar'))).toEqual({ tripId: 't1', stopId: 's1', name: 'Cafe | Bar' });
  });
});
