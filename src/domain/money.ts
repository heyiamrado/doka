const cash: Record<string, number> = { KHR: 0 };

const symbols: Record<string, string> = { KHR: '៛' };

export const digits = (currency: string) =>
  cash[currency] ??
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ??
  2;

type Format = { compact?: boolean; signed?: boolean; whole?: boolean };

const formatter = (currency: string, { compact, signed, whole }: Format) => {
  const places = whole ? 0 : digits(currency);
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

export function formatMoney(minor: number, currency: string, format: Format = {}) {
  const unit = 10 ** digits(currency);
  const isWhole = format.whole === true && minor % unit === 0;
  const parts = formatter(currency, { ...format, whole: isWhole }).formatToParts(minor / unit);
  const symbol = symbols[currency];
  if (!symbol) return parts.map((part) => part.value).join('');
  return parts
    .filter(
      (part, index) =>
        !(part.type === 'literal' && parts[index - 1]?.type === 'currency' && !part.value.trim()),
    )
    .map((part) => (part.type === 'currency' ? symbol : part.value))
    .join('');
}

export const currencySymbol = (currency: string) =>
  symbols[currency] ??
  formatter(currency, {})
    .formatToParts(0)
    .find((part) => part.type === 'currency')?.value ??
  currency;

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

export const spokenMoney = (minor: number, currency: string, signed = false) => {
  const places = digits(currency);
  const unit = 10 ** places;
  const amount = new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    currencyDisplay: 'name',
    minimumFractionDigits: minor % unit === 0 ? 0 : places,
    maximumFractionDigits: places,
  }).format(Math.abs(minor) / unit);
  if (minor < 0) return `minus ${amount}`;
  return signed && minor > 0 ? `plus ${amount}` : amount;
};
