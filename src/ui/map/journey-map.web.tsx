import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Image, Polyline, Text as SvgText } from 'react-native-svg';

import { useTheme } from '../theme';
import type { JourneyMapProps, LatLng } from './types';

const size = 1000;
const inset = 90;

export function JourneyMap({ lines, gaps, flags, pins, photos, head, onPhoto }: JourneyMapProps) {
  const { colors } = useTheme();
  const all = [...lines.flatMap((line) => line.segments.flat()), ...pins, ...(head ? [head] : [])];
  const lats = all.map((point) => point.lat);
  const lngs = all.map((point) => point.lng);
  const minLat = Math.min(...lats);
  const minLng = Math.min(...lngs);
  const span = Math.max(Math.max(...lats) - minLat, Math.max(...lngs) - minLng, 0.002);
  const x = (point: LatLng) => inset + ((point.lng - minLng) / span) * (size - inset * 2);
  const y = (point: LatLng) => size - inset - ((point.lat - minLat) / span) * (size - inset * 2);
  const path = (points: LatLng[]) => points.map((point) => `${x(point)},${y(point)}`).join(' ');

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.fill }]}>
      <Svg width="100%" height="70%" viewBox={`0 0 ${size} ${size}`} preserveAspectRatio="xMidYMid meet">
        {pins.map((pin, index) => (
          <G key={pin.id}>
            <Circle
              cx={x(pin)}
              cy={y(pin)}
              r={26}
              fill={colors.surface}
              stroke={colors.sky}
              strokeWidth={6}
            />
            <SvgText
              x={x(pin)}
              y={y(pin) + 10}
              fontSize={28}
              fontWeight="800"
              fill={colors.primary}
              textAnchor="middle"
            >
              {index + 1}
            </SvgText>
          </G>
        ))}
        {gaps.map((gap, index) => (
          <Polyline
            key={`gap-${index}`}
            points={path(gap)}
            fill="none"
            stroke={colors.textMuted}
            strokeWidth={6}
            strokeDasharray="4 16"
            strokeLinecap="round"
          />
        ))}
        {lines.flatMap((line) =>
          line.segments.map((segment, index) => (
            <Polyline
              key={`${line.id}-${index}`}
              points={path(segment)}
              fill="none"
              stroke={line.color}
              strokeWidth={10}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )),
        )}
        {flags.map((flag) => (
          <Circle
            key={flag.id}
            cx={x(flag)}
            cy={y(flag)}
            r={20}
            fill={colors.sun}
            stroke={colors.surface}
            strokeWidth={6}
          />
        ))}
        {photos.map((photo) => (
          <G key={photo.id} onPress={() => onPhoto?.(photo.id)}>
            <Defs>
              <ClipPath id={`clip-${photo.id}`}>
                <Circle cx={x(photo)} cy={y(photo)} r={34} />
              </ClipPath>
            </Defs>
            <Circle cx={x(photo)} cy={y(photo)} r={40} fill={colors.surface} />
            <Image
              href={photo.uri}
              x={x(photo) - 34}
              y={y(photo) - 34}
              width={68}
              height={68}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#clip-${photo.id})`}
            />
            {photo.count > 1 ? (
              <G>
                <Circle cx={x(photo) + 32} cy={y(photo) - 32} r={20} fill={colors.primary} />
                <SvgText
                  x={x(photo) + 32}
                  y={y(photo) - 23}
                  fontSize={24}
                  fontWeight="800"
                  fill={colors.onPrimary}
                  textAnchor="middle"
                >
                  {photo.count}
                </SvgText>
              </G>
            ) : null}
          </G>
        ))}
        {head ? (
          <G>
            <Circle cx={x(head)} cy={y(head)} r={34} fill={colors.primarySoft} />
            <Circle
              cx={x(head)}
              cy={y(head)}
              r={16}
              fill={colors.primary}
              stroke={colors.surface}
              strokeWidth={6}
            />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}
