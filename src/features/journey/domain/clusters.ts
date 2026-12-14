import { getDistance } from 'geolib';

import type { Photo } from './types';

export type Cluster = { id: string; lat: number; lng: number; uri: string; photoIds: string[] };

const toGeo = (point: { lat: number; lng: number }) => ({ latitude: point.lat, longitude: point.lng });

export function clusterPhotos(photos: Photo[], meters = 60): Cluster[] {
  const clusters: Cluster[] = [];
  for (const photo of photos) {
    const near = clusters.find((cluster) => getDistance(toGeo(cluster), toGeo(photo)) <= meters);
    if (near) near.photoIds.push(photo.id);
    else
      clusters.push({ id: photo.id, lat: photo.lat, lng: photo.lng, uri: photo.uri, photoIds: [photo.id] });
  }
  return clusters;
}
