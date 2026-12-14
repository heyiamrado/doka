import { db, latency } from '@/lib/local-db';

import type { PlaceRepository } from './place-repository';

export const localPlaces: PlaceRepository = {
  async stars(placeId) {
    await latency();
    return Object.values(db.getState().stars).filter((star) => star.placeId === placeId);
  },

  async toggleStar(userId, placeId) {
    await latency();
    const id = `${userId}:${placeId}`;
    const { [id]: existing, ...rest } = db.getState().stars;
    db.setState({
      stars: existing ? rest : { ...rest, [id]: { id, userId, placeId, at: new Date().toISOString() } },
    });
    return !existing;
  },

  async moments(placeId) {
    await latency();
    const { photos, profiles } = db.getState();
    return Object.values(photos)
      .filter((photo) => photo.isPublic && photo.placeId === placeId)
      .sort((a, b) => b.takenAt.localeCompare(a.takenAt))
      .map((photo) => ({ ...photo, name: profiles[photo.userId]?.name ?? 'A traveler' }));
  },
};
