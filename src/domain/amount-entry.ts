import { digits, parseMoney } from './money';

export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

const maxWhole = 9;

export const decimalMark =
  new Intl.NumberFormat().formatToParts(1.1).find((part) => part.type === 'decimal')?.value ?? '.';

export function press(text: string, key: Key, currency: string) {
  const places = digits(currency);
  const [whole = '', fraction] = text.split('.');
  if (key === 'back') return text.slice(0, -1);
  if (key === '.') return places === 0 || fraction !== undefined ? text : `${whole || '0'}.`;
  if (fraction !== undefined) return fraction.length < places ? text + key : text;
  if (whole === '0') return key;
  return whole.length < maxWhole ? text + key : text;
}

export function fit(text: string, currency: string) {
  const places = digits(currency);
  const [whole = '', fraction] = text.split('.');
  if (fraction === undefined) return text;
  return places === 0 ? whole : `${whole}.${fraction.slice(0, places)}`;
}

export const entryValue = (text: string, currency: string) =>
  text === '' ? 0 : (parseMoney(text, currency) ?? 0);

export function entryDisplay(text: string) {
  const [whole = '', fraction] = text.split('.');
  const grouped = new Intl.NumberFormat().format(Number(whole || '0'));
  return fraction === undefined ? grouped : `${grouped}${decimalMark}${fraction}`;
}
