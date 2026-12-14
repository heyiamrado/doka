import { readReceipt } from './receipt';

describe('readReceipt', () => {
  it('reads an ABA style transfer', () => {
    const guess = readReceipt([
      'Transfer Success',
      '-12.50 USD',
      'Transferred to',
      'KAMPOT PEPPER FARM',
      'Trx. ID: 123456789',
    ]);
    expect(guess).toEqual({ amount: 1250, currency: 'USD', title: 'KAMPOT PEPPER FARM' });
  });

  it('reads riel with thousands separators', () => {
    const guess = readReceipt(['Payment', 'Amount', '45,000 KHR', 'Merchant: Crab Market']);
    expect(guess).toEqual({ amount: 45000, currency: 'KHR', title: 'Crab Market' });
  });

  it('prefers the paid amount over a fee', () => {
    const guess = readReceipt(['Fee 0.00 USD', 'Total amount', '$ 8.00']);
    expect(guess.amount).toBe(800);
    expect(guess.currency).toBe('USD');
  });

  it('reads the riel sign', () => {
    expect(readReceipt(['៛ 12,000']).amount).toBe(12000);
  });

  it('returns nothing it cannot read', () => {
    expect(readReceipt(['Hello there'])).toEqual({
      amount: undefined,
      currency: undefined,
      title: undefined,
    });
  });
});
