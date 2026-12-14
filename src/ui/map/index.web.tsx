import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Polyline, Text as SvgText } from 'react-native-svg';

import { useTheme } from '../theme';
import { numbered } from './numbered';
import type { RouteMapProps } from './types';

export type { MapPoint, RouteMapProps } from './types';

const size = 1000;
const inset = 120;

export function RouteMap({ points, onSelect }: RouteMapProps) {
  const { colors } = useTheme();
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lngs) - Math.min(...lngs), 0.001);
  const place = (lat: number, lng: number) => ({
    x: inset + ((lng - Math.min(...lngs)) / span) * (size - inset * 2),
    y: size - inset - ((lat - Math.min(...lats)) / span) * (size - inset * 2),
  });
  const numbers = numbered(points);
  const spots = points.map((point) => ({ ...point, ...place(point.lat, point.lng) }));

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.fill }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} preserveAspectRatio="xMidYMid meet">
        <Polyline
          points={spots.map((spot) => `${spot.x},${spot.y}`).join(' ')}
          fill="none"
          stroke={colors.primary}
          strokeWidth={8}
          strokeDasharray="24 24"
        />
        {spots.map((spot) => (
          <G key={spot.id} onPress={() => onSelect?.(spot.id)}>
            <Circle
              cx={spot.x}
              cy={spot.y}
              r={40}
              fill={spot.mark ? colors.text : colors.primary}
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
              {spot.mark ?? numbers.get(spot.id)}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

export { JourneyMap } from './journey-map.web';
export type { JourneyLine, JourneyMapProps, LatLng } from './types';
