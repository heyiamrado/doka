const cash: Record<string, number> = { KHR: 0 };

export const digits = (currency: string) =>
  cash[currency] ??
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ??
  2;

type Format = { compact?: boolean; signed?: boolean };

const formatter = (currency: string, { compact, signed }: Format) => {
  const places = digits(currency);
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: compact ? 0 : places,
    maximumFractionDigits: compact ? 1 : places,
    signDisplay: signed ? 'exceptZero' : 'auto',
  });
};

export const formatMoney = (minor: number, currency: string, format: Format = {}) =>
  formatter(currency, format).format(minor / 10 ** digits(currency));

export const currencySymbol = (currency: string) =>
  formatter(currency, {})
    .formatToParts(0)
    .find((part) => part.type === 'currency')?.value ?? currency;

export const parseMoney = (text: string, currency: string): number | undefined => {
  const clean = text.replace(/[^\d.]/g, '');
  if (!/^\d+(\.\d*)?$/.test(clean)) return undefined;
  const [whole = '0', fraction = ''] = clean.split('.');
  const places = digits(currency);
  return Number(whole) * 10 ** places + Number(fraction.slice(0, places).padEnd(places, '0') || 0);
};

export const moneyText = (minor: number, currency: string) => {
  const places = digits(currency);
  const whole = Math.trunc(minor / 10 ** places);
  const fraction = String(minor % 10 ** places).padStart(places, '0');
  return places === 0 ? String(whole) : `${whole}.${fraction}`;
};
