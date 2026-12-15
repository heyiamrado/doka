import { roadUrl, toRoad } from './road';

describe('road', () => {
  it('builds an OSRM url with lng,lat pairs', () => {
    const url = roadUrl([
      { lat: 10.61258, lng: 104.1792 },
      { lat: 10.6, lng: 104.17 },
    ]);
    expect(url).toContain('/driving/104.17920,10.61258;104.17000,10.60000?');
    expect(url).toContain('geometries=geojson');
  });

  it('turns the route into points and legs', () => {
    const road = toRoad({
      code: 'Ok',
      routes: [
        {
          geometry: {
            coordinates: [
              [104.1, 10.6],
              [104.2, 10.7],
            ],
          },
          legs: [{ distance: 3100, duration: 480 }],
        },
      ],
    });
    expect(road.legs).toEqual([{ meters: 3100, seconds: 480 }]);
    expect(road.path).toEqual([
      { lat: 10.6, lng: 104.1 },
      { lat: 10.7, lng: 104.2 },
    ]);
  });

  it('fails when there is no route', () => {
    expect(() => toRoad({ code: 'NoRoute' })).toThrow();
  });
});
