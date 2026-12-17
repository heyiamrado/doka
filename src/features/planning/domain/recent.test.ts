import { addRecent, maxRecent } from './recent';
import type { Place } from './types';

const place = (id: string): Place => ({
  id,
  name: `Place ${id}`,
  city: 'Kampot',
  category: 'food',
  lat: 10.6,
  lng: 104.2,
  radius: 50,
});

describe('addRecent', () => {
  it('puts the newest first', () => {
    expect(addRecent([place('a')], place('b')).map((item) => item.id)).toEqual(['b', 'a']);
  });

  it('moves a place picked again to the top instead of keeping two', () => {
    const list = [place('a'), place('b'), place('c')];
    expect(addRecent(list, place('c')).map((item) => item.id)).toEqual(['c', 'a', 'b']);
  });

  it('keeps 14 and drops the oldest', () => {
    let list: Place[] = [];
    for (let index = 1; index <= 16; index += 1) list = addRecent(list, place(String(index)));
    expect(list).toHaveLength(maxRecent);
    expect(list[0]?.id).toBe('16');
    expect(list.at(-1)?.id).toBe('3');
  });
});
