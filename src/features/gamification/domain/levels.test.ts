import { levelOf, levelProgress } from './levels';

describe('levels', () => {
  it('follows floor(sqrt(points / 50)) + 1', () => {
    expect(levelOf(0)).toBe(1);
    expect(levelOf(49)).toBe(1);
    expect(levelOf(50)).toBe(2);
    expect(levelOf(200)).toBe(3);
  });

  it('measures the way to the next level', () => {
    expect(levelProgress(125)).toEqual({ level: 2, from: 50, to: 200, ratio: 0.5 });
  });
});
