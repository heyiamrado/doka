import { localJourney } from '@/features/journey/data/local-journey-repository';
import { resetToSeed } from '@/lib/local-db';

import { localPlaces } from './local-place-repository';

beforeEach(() => resetToSeed());

describe('localPlaces', () => {
  it('stars and unstars a place', async () => {
    const before = (await localPlaces.stars('place-bokor')).length;
    expect(await localPlaces.toggleStar('user-jane', 'place-bokor')).toBe(true);
    expect(await localPlaces.stars('place-bokor')).toHaveLength(before + 1);
    expect(await localPlaces.toggleStar('user-jane', 'place-bokor')).toBe(false);
    expect(await localPlaces.stars('place-bokor')).toHaveLength(before);
  });

  it('lists public moments newest first with names', async () => {
    const moments = await localPlaces.moments('place-bokor');
    expect(moments).toHaveLength(4);
    expect(moments[0]).toMatchObject({ name: 'Lena Hoffmann' });
  });

  it('shows a stop moment once it is made public', async () => {
    const [photo] = await localJourney.addPhotos('trip-kampot', 'user-jane', [
      {
        stopId: 'stop-kampot-4',
        takenAt: '2026-12-14T09:00:00.000Z',
        uri: 'file:///a.jpg',
        width: 4,
        height: 3,
        lat: 1,
        lng: 1,
      },
    ]);
    expect(await localPlaces.moments('place-bridge')).toHaveLength(0);
    await localJourney.updatePhoto(photo?.id ?? '', { isPublic: true });
    expect(await localPlaces.moments('place-bridge')).toMatchObject([
      { id: photo?.id, name: 'Jane Traveler' },
    ]);
  });
});
