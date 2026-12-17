import { readMapLink } from './map-link';

describe('readMapLink', () => {
  it('reads plain coordinates', () => {
    expect(readMapLink(' 10.4833, 104.3167 ')).toEqual({ kind: 'spot', lat: 10.4833, lng: 104.3167 });
  });

  it('reads a Google Maps place link, preferring the exact pin over the view centre', () => {
    const link =
      'https://www.google.com/maps/place/Kep+Crab+Market/@10.4830,104.3100,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d10.4833!4d104.3167';
    expect(readMapLink(link)).toEqual({ kind: 'spot', lat: 10.4833, lng: 104.3167, name: 'Kep Crab Market' });
  });

  it('reads a view link and a query link', () => {
    expect(readMapLink('https://www.google.com/maps/@11.5564,104.9282,15z')).toEqual({
      kind: 'spot',
      lat: 11.5564,
      lng: 104.9282,
    });
    expect(readMapLink('https://maps.google.com/?q=10.61%2C104.18')).toEqual({
      kind: 'spot',
      lat: 10.61,
      lng: 104.18,
    });
  });

  it('spots a short share link for the server to open', () => {
    expect(readMapLink('https://maps.app.goo.gl/AbC123xyz?g_st=ic')).toEqual({
      kind: 'short',
      url: 'https://maps.app.goo.gl/AbC123xyz',
    });
  });

  it('ignores ordinary search text and impossible numbers', () => {
    expect(readMapLink('kep crab market')).toBeUndefined();
    expect(readMapLink('95.1, 104.3')).toBeUndefined();
  });
});
