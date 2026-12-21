import type { ReactNode } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export type MapPoint = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  mark?: string;
  glyph?: ReactNode;
  tint?: string;
  isFeatured?: boolean;
  visit?: 'arrived' | 'skipped';
};

export type RouteMapProps = {
  points: MapPoint[];
  here?: LatLng;
  path?: LatLng[];
  onSelect?: (id: string) => void;
};

export type LatLng = {
  lat: number;
  lng: number;
};

export type JourneyLine = {
  id: string;
  color: string;
  segments: LatLng[][];
};

export type JourneyMapProps = {
  lines: JourneyLine[];
  gaps: LatLng[][];
  flags: (LatLng & { id: string; label: string })[];
  pins: MapPoint[];
  photos: (LatLng & { id: string; uri: string; count: number })[];
  head?: LatLng;
  focus: string;
  inset: number;
  isStatic?: boolean;
  onPhoto?: (id: string) => void;
  onPin?: (id: string) => void;
  sheetTop?: SharedValue<number>;
};

export type NavMapProps = {
  here?: LatLng;
  path?: LatLng[];
  target: MapPoint;
  inset: number;
};
