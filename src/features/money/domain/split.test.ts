import { allocate, checkSplit, weightsOf } from './split';

describe('allocate', () => {
  it('splits $100 three ways to the cent', () => {
    expect(allocate(10000, weightsOf({ method: 'equal', memberIds: ['c', 'a', 'b'] }))).toEqual({
      a: 3334,
      b: 3333,
      c: 3333,
    });
  });

  it('follows percents and shares', () => {
    expect(allocate(1000, { a: 50, b: 25, c: 25 })).toEqual({ a: 500, b: 250, c: 250 });
    expect(allocate(1001, { a: 2, b: 1 })).toEqual({ a: 667, b: 334 });
  });

  it('scales exact amounts onto a converted total', () => {
    const shares = allocate(6700, { a: 4000, b: 6000 });
    expect(shares).toEqual({ a: 2680, b: 4020 });
  });

  it('skips zero weights', () => {
    expect(allocate(900, { a: 1, b: 0, c: 2 })).toEqual({ a: 300, c: 600 });
  });
});

describe('checkSplit', () => {
  it('reports what is left for exact and percent', () => {
    expect(checkSplit(1000, { method: 'exact', amounts: { a: 400, b: 300 } })).toEqual({
      isValid: false,
      remaining: 300,
    });
    expect(checkSplit(1000, { method: 'percent', percents: { a: 60, b: 40 } }).isValid).toBe(true);
    expect(checkSplit(1000, { method: 'equal', memberIds: [] }).isValid).toBe(false);
  });
});
