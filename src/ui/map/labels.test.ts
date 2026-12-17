import { labelled } from './labels';

const at = (id: string, lat: number, lng: number) => ({ id, lat, lng });

describe('labelled', () => {
  it('shows no names when zoomed out', () => {
    expect(labelled([at('a', 10.48, 104.31)], 13).size).toBe(0);
  });

  it('keeps the nearer name when two would overlap', () => {
    const spots = [at('a', 10.4833, 104.3167), at('b', 10.48331, 104.3169), at('c', 10.4863, 104.3167)];
    expect([...labelled(spots, 16)]).toEqual(['a', 'c']);
  });

  it('names at most five places', () => {
    const spots = Array.from({ length: 8 }, (_, index) => at(String(index), 10.48 + index * 0.003, 104.31));
    expect(labelled(spots, 17).size).toBe(5);
  });
});
