import { scrub } from './crash';

describe('scrub', () => {
  it('drops query strings and hides invite codes', () => {
    expect(scrub('https://api.dokatrip.app/api/v1/invites/ABCDEFGHJK?x=1')).toBe(
      'https://api.dokatrip.app/api/v1/invites/…',
    );
    expect(scrub('tripwithdoka://join/ABCDEFGHJK#top')).toBe('tripwithdoka://join/…');
    expect(scrub('/api/v1/trips/1/photos?token=secret')).toBe('/api/v1/trips/1/photos');
  });
});
