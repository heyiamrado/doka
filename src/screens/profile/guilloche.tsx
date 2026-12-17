import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const width = 360;
const height = 220;

const wave = (line: number) => {
  const base = 18 + line * 10;
  const points = Array.from({ length: 73 }, (_, step) => {
    const x = step * 5;
    const y = base + 7 * Math.sin(x / 26 + line * 0.55) + 3 * Math.sin(x / 9 - line * 0.8);
    return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return points.join(' ');
};

const rosette = (cx: number, cy: number) => {
  const big = 60;
  const small = 21;
  const arm = 44;
  const points = Array.from({ length: 721 }, (_, step) => {
    const t = (step / 720) * Math.PI * 14;
    const x = cx + (big - small) * Math.cos(t) + arm * Math.cos(((big - small) / small) * t);
    const y = cy + (big - small) * Math.sin(t) - arm * Math.sin(((big - small) / small) * t);
    return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return points.join(' ');
};

const waves = Array.from({ length: 20 }, (_, line) => wave(line));
const flower = rosette(292, 118);

export function Guilloche() {
  return (
    <Svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      {waves.map((path, line) => (
        <Path
          key={line}
          d={path}
          stroke={line % 2 === 0 ? '#2A5CF2' : '#1FC8A0'}
          strokeOpacity={0.13}
          strokeWidth={0.7}
          fill="none"
        />
      ))}
      <Path d={flower} stroke="#2A5CF2" strokeOpacity={0.16} strokeWidth={0.6} fill="none" />
    </Svg>
  );
}
