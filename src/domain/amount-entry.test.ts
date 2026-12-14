import { entryDisplay, entryValue, fit, press, type Key } from './amount-entry';

const type = (keys: Key[], currency: string) => keys.reduce((text, key) => press(text, key, currency), '');

describe('amount entry', () => {
  it('builds USD cents as integers', () => {
    const text = type(['1', '2', '.', '3', '4', '5'], 'USD');
    expect(text).toBe('12.34');
    expect(entryValue(text, 'USD')).toBe(1234);
  });

  it('has no decimals for JPY and KHR', () => {
    expect(type(['5', '.', '0', '0'], 'JPY')).toBe('500');
    expect(entryValue(type(['4', '0', '0', '0', '0'], 'KHR'), 'KHR')).toBe(40000);
  });

  it('drops leading zeros and handles delete', () => {
    expect(type(['0', '0', '7'], 'USD')).toBe('7');
    expect(type(['.', '5'], 'USD')).toBe('0.5');
    expect(type(['9', '9', 'back'], 'USD')).toBe('9');
    expect(entryValue('', 'USD')).toBe(0);
  });

  it('caps the whole part at nine digits', () => {
    expect(type(Array<Key>(12).fill('9'), 'JPY')).toBe('999999999');
  });

  it('fits text to a new currency', () => {
    expect(fit('12.345', 'USD')).toBe('12.34');
    expect(fit('12.5', 'JPY')).toBe('12');
  });

  it('groups the whole part while typing', () => {
    expect(entryDisplay('12345.5')).toBe('12,345.5');
    expect(entryDisplay('')).toBe('0');
  });
});
