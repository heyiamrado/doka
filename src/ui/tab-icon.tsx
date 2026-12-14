import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from './theme';

export type TabIconName = 'trips' | 'explore' | 'profile';

type Props = {
  name: TabIconName;
  color: ColorValue;
  active?: boolean;
  size?: number;
};

export function TabIcon({ name, color, active, size = 26 }: Props) {
  const { colors } = useTheme();
  const fill = active ? colors.sky : 'none';
  const stroke = {
    stroke: color,
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'trips' ? (
        <>
          <Path d="M9 7V5.6A2.1 2.1 0 0 1 11.1 3.5h1.8A2.1 2.1 0 0 1 15 5.6V7" fill="none" {...stroke} />
          <Rect x={3.2} y={7} width={17.6} height={13} rx={4.2} fill={fill} {...stroke} />
          <Path d="M3.6 12.6h16.8M10.2 12.6v1.6M13.8 12.6v1.6" {...stroke} />
        </>
      ) : null}
      {name === 'explore' ? (
        <>
          <Path d="M3.5 6.8 8.8 4.3l6.4 2.5 5.3-2.5v12.9l-5.3 2.5-6.4-2.5-5.3 2.5Z" fill={fill} {...stroke} />
          <Path d="M8.8 4.6v12.4M15.2 7v12.4" {...stroke} />
        </>
      ) : null}
      {name === 'profile' ? (
        <>
          <Circle cx={12} cy={8.4} r={4.3} fill={fill} {...stroke} />
          <Path d="M4.4 20.2c0-3.6 3.4-6.1 7.6-6.1s7.6 2.5 7.6 6.1" fill={fill} {...stroke} />
        </>
      ) : null}
    </Svg>
  );
}
