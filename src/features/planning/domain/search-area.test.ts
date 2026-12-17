import { searchArea } from './search-area';

const kampot = { lat: 10.6104, lng: 104.1815, country: 'KH' };
const phnomPenh = { lat: 11.5564, lng: 104.9282, country: 'KH' };
const bangkok = { lat: 13.7563, lng: 100.5018, country: 'TH' };
const kep = { lat: 10.4833, lng: 104.3167, country: 'KH' };

describe('searchArea', () => {
  it('keeps a trip inside one country to that country, nearest the destination', () => {
    expect(searchArea({ destination: kampot, origin: phnomPenh, here: phnomPenh })).toEqual({
      lat: kampot.lat,
      lng: kampot.lng,
      countries: ['KH'],
    });
  });

  it('covers every country a cross-border trip touches', () => {
    expect(searchArea({ destination: kampot, origin: bangkok })?.countries).toEqual(['KH', 'TH']);
    expect(searchArea({ destination: kampot, here: bangkok })?.countries).toEqual(['KH', 'TH']);
  });

  it('puts places around you first once you are near the destination', () => {
    expect(searchArea({ destination: kampot, here: kep })).toMatchObject({ lat: kep.lat, lng: kep.lng });
  });

  it('falls back to the planned stops, then the start, without a country limit when none is known', () => {
    const middle = { lat: 10.5, lng: 104.2 };
    expect(searchArea({ middle })).toEqual({ ...middle, countries: [] });
    expect(searchArea({ origin: { lat: 1, lng: 2 } })).toEqual({ lat: 1, lng: 2, countries: [] });
    expect(searchArea({})).toBeUndefined();
  });
});
