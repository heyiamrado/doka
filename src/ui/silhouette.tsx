import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from './theme';

export function Silhouette({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={38} r={18} fill={colors.primary} fillOpacity={0.55} />
      <Path d="M14 100 C14 74 32 63 50 63 C68 63 86 74 86 100 Z" fill={colors.primary} fillOpacity={0.55} />
    </Svg>
  );
}
