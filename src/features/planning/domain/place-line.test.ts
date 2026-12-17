import { placeLine } from './place-line';

describe('placeLine', () => {
  it('joins the address parts once each, street first', () => {
    expect(
      placeLine({
        street: 'Street 184',
        commune: 'Sangkat Phsar Kandal Ti Pir',
        district: 'Khan Daun Penh',
        province: 'Phnom Penh',
      }),
    ).toBe('Street 184, Sangkat Phsar Kandal Ti Pir, Khan Daun Penh, Phnom Penh');
    expect(
      placeLine({ street: 'Trauy Koh Road', district: 'Kampot', city: 'kampot', province: 'Kampot' }),
    ).toBe('Trauy Koh Road, Kampot');
    expect(placeLine({})).toBe('');
  });
});
