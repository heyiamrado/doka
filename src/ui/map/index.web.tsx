import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Polyline, Text as SvgText } from 'react-native-svg';

import { useTheme } from '../theme';
import { numbered } from './numbered';
import type { RouteMapProps } from './types';

export type { MapPoint, RouteMapProps } from './types';

const size = 1000;
const inset = 240;
const short = (label: string) => (label.length > 18 ? `${label.slice(0, 17)}…` : label);

export function RouteMap({ points, here, path, onSelect }: RouteMapProps) {
  const { colors } = useTheme();
  const all = [...points, ...(here ? [here] : []), ...(path ?? [])];
  const lats = all.map((point) => point.lat);
  const lngs = all.map((point) => point.lng);
  const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lngs) - Math.min(...lngs), 0.001);
  const place = (lat: number, lng: number) => ({
    x: inset + ((lng - Math.min(...lngs)) / span) * (size - inset * 2),
    y: size - inset - ((lat - Math.min(...lats)) / span) * (size - inset * 2),
  });
  const dot = (point: { lat: number; lng: number }) => {
    const spot = place(point.lat, point.lng);
    return { cx: spot.x, cy: spot.y };
  };
  const tint = (point: (typeof points)[number]) =>
    point.mark
      ? colors.text
      : point.visit === 'arrived'
        ? colors.success
        : point.visit === 'skipped'
          ? colors.textMuted
          : colors.primary;
  const line = (route: { lat: number; lng: number }[]) =>
    route
      .map((point) => place(point.lat, point.lng))
      .map((spot) => `${spot.x},${spot.y}`)
      .join(' ');
  const numbers = numbered(points);
  const spots = points.map((point) => ({ ...point, ...place(point.lat, point.lng) }));

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.fill }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} preserveAspectRatio="xMidYMid meet">
        {path ? (
          <>
            <Polyline
              points={line(path)}
              fill="none"
              stroke={colors.surface}
              strokeWidth={22}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <Polyline
              points={line(path)}
              fill="none"
              stroke={colors.primary}
              strokeWidth={12}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </>
        ) : (
          <Polyline
            points={spots.map((spot) => `${spot.x},${spot.y}`).join(' ')}
            fill="none"
            stroke={colors.primary}
            strokeWidth={8}
            strokeDasharray="24 24"
          />
        )}
        {spots.map((spot) => (
          <G key={`${spot.id}-name`} pointerEvents="none">
            <SvgText
              x={spot.x}
              y={spot.y + 100}
              fontSize={38}
              fontWeight="800"
              fill={colors.surface}
              stroke={colors.surface}
              strokeWidth={14}
              strokeLinejoin="round"
              textAnchor="middle"
            >
              {short(spot.label)}
            </SvgText>
            <SvgText
              x={spot.x}
              y={spot.y + 100}
              fontSize={38}
              fontWeight="800"
              fill={colors.text}
              textAnchor="middle"
            >
              {short(spot.label)}
            </SvgText>
          </G>
        ))}
        {spots.map((spot) => (
          <G key={spot.id} onPress={() => onSelect?.(spot.id)}>
            <Circle
              cx={spot.x}
              cy={spot.y}
              r={40}
              fill={tint(spot)}
              stroke={colors.surface}
              strokeWidth={10}
            />
            <SvgText
              x={spot.x}
              y={spot.y + 14}
              fontSize={40}
              fontWeight="800"
              fill={colors.onPrimary}
              textAnchor="middle"
            >
              {spot.visit === 'arrived' ? '✓' : (spot.mark ?? numbers.get(spot.id))}
            </SvgText>
          </G>
        ))}
        {here ? (
          <G>
            <Circle {...dot(here)} r={60} fill={colors.primary} opacity={0.18} />
            <Circle {...dot(here)} r={24} fill={colors.primary} stroke="#ffffff" strokeWidth={8} />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

export { JourneyMap } from './journey-map.web';
export type { JourneyLine, JourneyMapProps, LatLng } from './types';
