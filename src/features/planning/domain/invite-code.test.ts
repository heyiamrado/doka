import { cleanCode, codeLength, newCode, showCode } from './invite-code';

describe('invite codes', () => {
  it('are 10 characters without look-alikes', () => {
    const codes = Array.from({ length: 50 }, newCode);
    expect(codes.every((code) => code.length === codeLength && /^[A-HJ-NP-Z2-9]+$/.test(code))).toBe(true);
    expect(new Set(codes).size).toBe(50);
  });

  it('read typed or pasted codes with dashes, spaces or lower case', () => {
    expect(cleanCode(' kx7p2-mq9rt ')).toBe('KX7P2MQ9RT');
    expect(cleanCode('KX7P2 MQ9RT extra')).toBe('KX7P2MQ9RT');
  });

  it('show in two groups of five', () => {
    expect(showCode('KX7P2MQ9RT')).toBe('KX7P2-MQ9RT');
  });
});
