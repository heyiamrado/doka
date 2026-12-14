import { GeoJSONSource, Layer, type LngLat, type LngLatBounds } from '@maplibre/maplibre-react-native';

import type { LatLng } from './types';

const styles = {
  light: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};

export const mapStyle = (scheme: 'light' | 'dark') => styles[scheme];

export const lngLat = (point: LatLng): LngLat => [point.lng, point.lat];

export const boundsOf = (points: LatLng[]): LngLatBounds | undefined => {
  if (points.length < 2) return undefined;
  const lngs = points.map((point) => point.lng);
  const lats = points.map((point) => point.lat);
  const west = Math.min(...lngs);
  const east = Math.max(...lngs);
  const south = Math.min(...lats);
  const north = Math.max(...lats);
  return east - west < 0.0005 && north - south < 0.0005 ? undefined : [west, south, east, north];
};

type LineProps = {
  id: string;
  points: LatLng[];
  color: string;
  width: number;
  dash?: number[];
};

export function Line({ id, points, color, width, dash }: LineProps) {
  if (points.length < 2) return null;
  return (
    <GeoJSONSource
      id={id}
      data={{
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: points.map(lngLat) },
      }}
    >
      <Layer
        id={`${id}-line`}
        type="line"
        layout={{ 'line-cap': dash ? 'butt' : 'round', 'line-join': 'round' }}
        paint={{ 'line-color': color, 'line-width': width, ...(dash ? { 'line-dasharray': dash } : {}) }}
      />
    </GeoJSONSource>
  );
}
