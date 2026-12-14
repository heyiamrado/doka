import { toName } from './geocode';

describe('toName', () => {
  it('joins district and city', () => {
    expect(toName({ district: 'Tuol Kouk', city: 'Phnom Penh' })).toBe('Tuol Kouk, Phnom Penh');
  });

  it('drops repeats and gaps', () => {
    expect(toName({ subregion: 'Kampot', region: 'Kampot' })).toBe('Kampot');
    expect(toName(undefined)).toBe('');
  });
});
