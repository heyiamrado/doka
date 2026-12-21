import { currencySymbol, formatMoney, moneyText, parseMoney, spokenMoney } from './money';

describe('parseMoney', () => {
  it('reads minor units without floats', () => {
    expect(parseMoney('12.34', 'USD')).toBe(1234);
    expect(parseMoney('12.3', 'USD')).toBe(1230);
    expect(parseMoney('3000', 'JPY')).toBe(3000);
    expect(parseMoney('1,500', 'USD')).toBe(150000);
  });

  it('rejects junk', () => {
    expect(parseMoney('', 'USD')).toBeUndefined();
    expect(parseMoney('abc', 'USD')).toBeUndefined();
  });

  it('round-trips through moneyText', () => {
    expect(moneyText(150005, 'USD')).toBe('1500.05');
    expect(moneyText(3000, 'JPY')).toBe('3000');
  });
});

describe('formatMoney', () => {
  it('uses the right digits per currency', () => {
    expect(formatMoney(123456, 'USD')).toBe('$1,234.56');
    expect(formatMoney(123456, 'JPY')).toBe('¥123,456');
    expect(formatMoney(40000, 'KHR')).toBe('៛40,000');
    expect(formatMoney(120400, 'USD', { whole: true })).toBe('$1,204');
    expect(formatMoney(120450, 'USD', { whole: true })).toBe('$1,204.50');
    expect(formatMoney(-2500, 'KHR', { signed: true })).toBe('-៛2,500');
    expect(formatMoney(12000000, 'KHR', { compact: true })).toBe('៛12M');
  });

  it('signs and compacts', () => {
    expect(formatMoney(1250, 'USD', { signed: true })).toBe('+$12.50');
    expect(formatMoney(-1250, 'USD', { signed: true })).toBe('-$12.50');
    expect(formatMoney(0, 'USD', { signed: true })).toBe('$0.00');
    expect(formatMoney(123456789, 'USD', { compact: true })).toBe('$1.2M');
  });

  it('finds the symbol', () => {
    expect(currencySymbol('EUR')).toBe('€');
    expect(currencySymbol('KHR')).toBe('៛');
  });
});

describe('spokenMoney', () => {
  it('reads amounts as full phrases for screen readers', () => {
    expect(spokenMoney(1250, 'USD')).toBe('12.50 US dollars');
    expect(spokenMoney(1200, 'USD')).toBe('12 US dollars');
    expect(spokenMoney(500000, 'KHR')).toBe('500,000 Cambodian riels');
    expect(spokenMoney(-300, 'USD', true)).toBe('minus 3 US dollars');
    expect(spokenMoney(300, 'USD', true)).toBe('plus 3 US dollars');
    expect(spokenMoney(0, 'USD', true)).toBe('0 US dollars');
  });
});
