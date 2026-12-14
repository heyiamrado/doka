import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Image, Path, Polyline, Text as SvgText } from 'react-native-svg';

import { gold, useTheme } from '../theme';
import type { JourneyMapProps, LatLng } from './types';

const size = 1000;
const inset = 90;

const teardrop = (cx: number, cy: number, r: number) =>
  `M ${cx} ${cy} C ${cx - r * 0.4} ${cy - r * 0.9} ${cx - r * 1.2} ${cy - r * 1.4} ${cx - r * 1.2} ${cy - r * 2} A ${r * 1.2} ${r * 1.2} 0 1 1 ${cx + r * 1.2} ${cy - r * 2} C ${cx + r * 1.2} ${cy - r * 1.4} ${cx + r * 0.4} ${cy - r * 0.9} ${cx} ${cy} Z`;

export function JourneyMap({ lines, gaps, flags, pins, photos, head, onPhoto, onPin }: JourneyMapProps) {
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
        {pins.map((pin, index) =>
          pin.glyph ? (
            <G key={pin.id} onPress={() => onPin?.(pin.id)}>
              <Path
                d={teardrop(x(pin), y(pin), pin.isFeatured ? 30 : 24)}
                fill={pin.isFeatured ? gold.base : colors.primary}
                stroke="#ffffff"
                strokeWidth={6}
              />
              <Circle
                cx={x(pin)}
                cy={y(pin) - (pin.isFeatured ? 54 : 44)}
                r={pin.isFeatured ? 11 : 9}
                fill="#ffffff"
              />
            </G>
          ) : (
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
          ),
        )}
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
            <Circle cx={x(head)} cy={y(head)} r={60} fill={colors.primary} opacity={0.12} />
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
