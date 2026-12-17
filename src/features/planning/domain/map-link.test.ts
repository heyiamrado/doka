import { readMapLink, shareTitle } from './map-link';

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
      kind: 'open',
      url: 'https://maps.app.goo.gl/AbC123xyz',
    });
  });

  it('ignores ordinary search text and impossible numbers', () => {
    expect(readMapLink('kep crab market')).toBeUndefined();
    expect(readMapLink('95.1, 104.3')).toBeUndefined();
  });
});

describe('a Google Maps place link without coordinates', () => {
  it('is sent to the server to work out the spot', () => {
    const link =
      'https://www.google.com/maps/place/J56C%2B5R7+Monyda+boutique,+Kampot/data=!4m2!3m1!1s0x31:0x36';
    expect(readMapLink(link)).toEqual({ kind: 'open', url: link });
  });
});

describe('shared text from Google Maps', () => {
  const shared = 'Monyda boutique\nhttps://maps.app.goo.gl/CXFeVLE7Lq52uoz58';

  it('finds the short link inside the shared text', () => {
    expect(readMapLink(shared)).toEqual({ kind: 'open', url: 'https://maps.app.goo.gl/CXFeVLE7Lq52uoz58' });
  });

  it('takes the place name from the first line', () => {
    expect(shareTitle(shared)).toBe('Monyda boutique');
    expect(shareTitle('https://maps.app.goo.gl/CXFeVLE7Lq52uoz58')).toBeUndefined();
  });

  it('reads the real full link it opens to', () => {
    const full =
      'https://www.google.com/maps/place/Monyda+boutique/@10.6102364,104.1695032,17z/data=!3m1!4b1!4m9!3m8!1s0x310837f8bf331e31:0x36daa1f9b186bbbf!5m2!4m1!1i2!8m2!3d10.6102311!4d104.1720781!16s%2Fg%2F11s1rhm_l2';
    expect(readMapLink(full)).toEqual({
      kind: 'spot',
      lat: 10.6102311,
      lng: 104.1720781,
      name: 'Monyda boutique',
    });
  });
});
