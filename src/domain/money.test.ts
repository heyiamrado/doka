import { moneyText, parseMoney } from './money';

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
