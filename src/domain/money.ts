const digits = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

export const formatMoney = (minor: number, currency: string, options: Intl.NumberFormatOptions = {}) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency, ...options }).format(
    minor / 10 ** digits(currency),
  );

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
