export type MapPoint = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  mark?: string;
};

export type RouteMapProps = {
  points: MapPoint[];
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
};
