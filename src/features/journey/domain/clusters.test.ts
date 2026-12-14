import { clusterPhotos } from './clusters';
import type { Photo } from './types';

const photo = (id: string, lat: number): Photo => ({
  id,
  tripId: 't',
  userId: 'u',
  lat,
  lng: 139.7,
  takenAt: '2026-12-13T09:00:00.000Z',
  uri: `file://${id}.jpg`,
  width: 4,
  height: 3,
});

describe('clusterPhotos', () => {
  it('groups photos taken close together under the first one', () => {
    const clusters = clusterPhotos([photo('a', 35.7), photo('b', 35.7003), photo('c', 35.71)]);
    expect(clusters).toHaveLength(2);
    expect(clusters[0]).toMatchObject({ id: 'a', uri: 'file://a.jpg', photoIds: ['a', 'b'] });
    expect(clusters[1]?.photoIds).toEqual(['c']);
  });
});
