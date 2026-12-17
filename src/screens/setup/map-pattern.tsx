import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/ui';

const gold = '#FFC53D';
const park = '#CDEFE3';
const water = '#C9DBFF';

const mains = ['M-20 70 L380 40', 'M-20 200 L380 168', 'M70 -20 L110 300', 'M262 -20 L300 300'];

const streets = [
  'M-20 130 L380 104',
  'M-20 250 L380 226',
  'M20 -20 L52 300',
  'M160 -20 L196 300',
  'M210 -20 L246 300',
  'M330 -20 L362 300',
  'M-20 14 L380 -10',
];

const pin = (x: number, y: number) => (
  <G key={`${x}-${y}`}>
    <Circle cx={x} cy={y} r={10} fill={gold} />
    <Circle cx={x} cy={y} r={4} fill="#FFFFFF" />
  </G>
);

export function MapPattern() {
  const { colors } = useTheme();
  return (
    <Svg
      viewBox="0 0 360 260"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Rect x={0} y={0} width={360} height={260} fill={colors.primarySoft} />
      <Path
        d="M-20 92 C 60 110, 120 60, 200 84 S 320 140, 380 118 L380 146 C 320 166, 260 112, 200 112 S 60 138, -20 122 Z"
        fill={water}
      />
      <Rect x={118} y={150} width={78} height={58} rx={14} fill={park} transform="rotate(-5 157 179)" />
      <Rect x={300} y={182} width={70} height={52} rx={14} fill={park} transform="rotate(-5 335 208)" />
      <Rect x={-10} y={-6} width={64} height={52} rx={14} fill={park} transform="rotate(-5 22 20)" />
      {streets.map((d) => (
        <Path key={d} d={d} stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={4} />
      ))}
      {mains.map((d) => (
        <Path key={d} d={d} stroke="#FFFFFF" strokeWidth={9} />
      ))}
      <Defs>
        <LinearGradient id="fade" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={colors.primary} stopOpacity={0.75} />
          <Stop offset="0.35" stopColor={colors.primary} stopOpacity={0.25} />
          <Stop offset="0.6" stopColor={colors.primary} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={260} fill="url(#fade)" />
      <Path
        d="M34 194 C 30 140, 90 150, 96 90 M276 60 C 300 110, 330 140, 318 184"
        stroke={colors.primary}
        strokeOpacity={0.55}
        strokeWidth={3}
        strokeDasharray="2 8"
        strokeLinecap="round"
        fill="none"
      />
      {pin(34, 194)}
      {pin(318, 184)}
    </Svg>
  );
}
