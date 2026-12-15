import { directionsUrl, toDirections } from './directions';

describe('directions', () => {
  it('asks OSRM for turn by turn steps', () => {
    const url = directionsUrl({ lat: 10.6, lng: 104.17 }, { lat: 10.61, lng: 104.18 });
    expect(url).toContain('/driving/104.17000,10.60000;104.18000,10.61000?');
    expect(url).toContain('steps=true');
  });

  it('turns the reply into a path, totals and spoken steps', () => {
    const directions = toDirections(
      {
        code: 'Ok',
        routes: [
          {
            distance: 900,
            duration: 120,
            geometry: {
              coordinates: [
                [104.17, 10.6],
                [104.18, 10.61],
              ],
            },
            legs: [
              {
                steps: [
                  { name: 'River Rd', maneuver: { type: 'depart', location: [104.17, 10.6] } },
                  {
                    name: 'Street 1',
                    maneuver: { type: 'turn', modifier: 'left', location: [104.175, 10.605] },
                  },
                  { name: '', maneuver: { type: 'arrive', location: [104.18, 10.61] } },
                ],
              },
            ],
          },
        ],
      },
      'Café',
    );
    expect(directions.meters).toBe(900);
    expect(directions.steps.map((step) => step.text)).toEqual([
      'Head out on River Rd',
      'Turn left onto Street 1',
      'Arrive at Café',
    ]);
    expect(directions.steps[1]?.at).toEqual({ lat: 10.605, lng: 104.175 });
  });

  it('fails when there is no route', () => {
    expect(() => toDirections({ code: 'NoRoute' }, 'Café')).toThrow();
  });
});
