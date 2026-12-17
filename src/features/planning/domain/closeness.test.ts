import { closeness } from './closeness';

describe('closeness', () => {
  it('sorts distances into walkable, a ride away and far', () => {
    expect(closeness(350)).toBe('near');
    expect(closeness(1_000)).toBe('near');
    expect(closeness(4_200)).toBe('ride');
    expect(closeness(15_000)).toBe('ride');
    expect(closeness(160_000)).toBe('far');
  });
});
