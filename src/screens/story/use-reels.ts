import type { ImageSource } from 'expo-image';
import { useState } from 'react';

import { useSession } from '@/features/auth';
import { useCandidates } from '@/features/gamification';
import { usePhotos } from '@/features/journey';
import { useMembers } from '@/features/planning';
import { placePhoto } from '@/screens/place/image';

export const featuredId = 'featured';

const lifetime = 24 * 60 * 60 * 1000;

export type Slide = {
  id: string;
  source: ImageSource;
  caption?: string;
  takenAt?: string;
  placeId?: string;
};

export type Reel = { id: string; name: string; kind: 'featured' | 'me' | 'member'; slides: Slide[] };

export function useReels(tripId: string): Reel[] {
  const me = useSession().data?.userId;
  const photos = usePhotos(tripId).data ?? [];
  const members = useMembers(tripId).data ?? [];
  const { city, featured } = useCandidates(tripId);
  const [now] = useState(Date.now);
  const since = new Date(now - lifetime).toISOString();
  const names = new Map(members.flatMap((member) => (member.userId ? [[member.userId, member.name]] : [])));

  const byUser = new Map<string, Slide[]>();
  const live = photos.filter((photo) => new Date(photo.takenAt).toISOString() >= since);
  for (const photo of [...live].sort((a, b) => a.takenAt.localeCompare(b.takenAt))) {
    byUser.set(photo.userId, [...(byUser.get(photo.userId) ?? []), { ...photo, source: { uri: photo.uri } }]);
  }
  const latest = (reel: Reel) => reel.slides.at(-1)?.takenAt ?? '';
  const people = [...byUser]
    .map(([userId, slides]): Reel => ({
      id: userId,
      name: names.get(userId) ?? 'Traveler',
      kind: userId === me ? 'me' : 'member',
      slides,
    }))
    .sort((a, b) => Number(b.kind === 'me') - Number(a.kind === 'me') || latest(b).localeCompare(latest(a)));

  const picks = featured.flatMap(({ place }) => {
    const photo = placePhoto(place.image);
    return photo
      ? [{ id: `featured-${place.id}`, source: photo.source, caption: place.name, placeId: place.id }]
      : [];
  });
  const spotlight: Reel[] = picks.length
    ? [{ id: featuredId, name: city || 'Featured', kind: 'featured', slides: picks }]
    : [];
  return [...spotlight, ...people];
}
