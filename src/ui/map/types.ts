export type MapPoint = {
  id: string;
  lat: number;
  lng: number;
  label: string;
};

export type RouteMapProps = {
  points: MapPoint[];
  onSelect?: (id: string) => void;
};
