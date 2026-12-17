import { nextLookup } from './lookup';

const pin = { lat: 10.4833, lng: 104.3167 };

describe('nextLookup', () => {
  it('searches the first spot', () => {
    expect(nextLookup(undefined, pin)).toBe(pin);
  });

  it('keeps the last search while the pin moved less than 120 m', () => {
    expect(nextLookup(pin, { lat: 10.4838, lng: 104.3169 })).toBe(pin);
  });

  it('searches again once the pin moved further', () => {
    const far = { lat: 10.4863, lng: 104.3167 };
    expect(nextLookup(pin, far)).toBe(far);
  });
});
