import { readPlusCode } from './plus-code';

const kampot = { lat: 10.6104, lng: 104.1815 };
const townAt = (town: string) => (town.toLowerCase() === 'kampot' ? kampot : undefined);

describe('readPlusCode', () => {
  it('finds a short code next to the town it names, like Grab', () => {
    const spot = readPlusCode('J59F+GJ Kampot', townAt);
    expect(spot).toMatchObject({ kind: 'spot', code: 'J59F+GJ', address: 'Kampot', isExact: true });
    expect(spot?.lat).toBeCloseTo(10.6187, 3);
    expect(spot?.lng).toBeCloseTo(104.174, 3);
  });

  it('reads a full code anywhere and a short one near the traveller', () => {
    expect(readPlusCode('7P26J59F+GJ', townAt)?.lat).toBeCloseTo(10.6187, 3);
    expect(readPlusCode('j59f+gj', townAt, kampot)?.lng).toBeCloseTo(104.174, 3);
  });

  it('ignores text without a usable code', () => {
    expect(readPlusCode('Kep Crab Market', townAt)).toBeUndefined();
    expect(readPlusCode('J59F+GJ', townAt)).toBeUndefined();
    expect(readPlusCode('A1B2+C3 Kampot', townAt)).toBeUndefined();
  });
});
