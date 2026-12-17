type Spot = { id: string; lat: number; lng: number };

export const labelZoom = 14.5;

const most = 5;
const wide = 160;
const tall = 26;

const pixels = (spot: Spot, zoom: number) => {
  const scale = (256 * 2 ** zoom) / 360;
  const sin = Math.sin((spot.lat * Math.PI) / 180);
  return {
    x: (spot.lng + 180) * scale,
    y: (180 - (90 / Math.PI) * Math.log((1 + sin) / (1 - sin))) * scale,
  };
};

export function labelled(spots: Spot[], zoom: number) {
  if (zoom < labelZoom) return new Set<string>();
  const kept: { x: number; y: number }[] = [];
  const ids = new Set<string>();
  for (const spot of spots.slice(0, most)) {
    const point = pixels(spot, zoom);
    const clash = kept.some(
      (other) => Math.abs(other.x - point.x) < wide && Math.abs(other.y - point.y) < tall,
    );
    if (clash) continue;
    kept.push(point);
    ids.add(spot.id);
  }
  return ids;
}
