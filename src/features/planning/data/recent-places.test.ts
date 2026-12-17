import { useRecentStore } from './recent-places';

const kep = {
  id: 'p1',
  name: 'Kep Beach',
  city: 'Kep',
  category: 'nature' as const,
  lat: 10.48,
  lng: 104.31,
  radius: 200,
};

describe('recent places store', () => {
  it('keeps a separate list per account and clears one without touching the other', () => {
    const { add, clear } = useRecentStore.getState();
    add('user-a', kep);
    add('user-b', { ...kep, id: 'p2' });
    expect(useRecentStore.getState().byUser['user-a']?.map((place) => place.id)).toEqual(['p1']);
    clear('user-a');
    expect(useRecentStore.getState().byUser['user-a']).toEqual([]);
    expect(useRecentStore.getState().byUser['user-b']?.map((place) => place.id)).toEqual(['p2']);
  });
});
