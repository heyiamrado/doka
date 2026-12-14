import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { PlaceCategory } from '@/features/planning';

type Props = {
  category: PlaceCategory;
  color: ColorValue;
  size?: number;
};

export function PlaceIcon({ category, color, size = 24 }: Props) {
  const stroke = {
    stroke: color,
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {category === 'landmark' ? (
        <Path d="M4 20h16M5 9.5h14M12 4 4.5 8h15ZM7 12v5M12 12v5M17 12v5" {...stroke} />
      ) : null}
      {category === 'museum' ? (
        <>
          <Rect x={4} y={4.5} width={16} height={15} rx={2.5} {...stroke} />
          <Path d="m4.5 16 4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5" {...stroke} />
          <Circle cx={15} cy={8.5} r={1.4} {...stroke} />
        </>
      ) : null}
      {category === 'nature' ? (
        <Path
          d="M12 20v-6M12 3.5c3.5 2.5 5.5 5.5 5.5 8a5.5 5.5 0 0 1-11 0c0-2.5 2-5.5 5.5-8ZM12 14l-2.5-2.5M12 12l2-2"
          {...stroke}
        />
      ) : null}
      {category === 'viewpoint' ? (
        <>
          <Path d="m3 19 6.5-9 4 5.5 2.5-3 5 6.5Z" {...stroke} />
          <Circle cx={17} cy={6} r={2} {...stroke} />
        </>
      ) : null}
      {category === 'food' ? (
        <Path d="M14.5 3.5 11 10M19 4.5 14 10M3.5 11h17a8.5 8.5 0 0 1-17 0Z" {...stroke} />
      ) : null}
      {category === 'shopping' ? (
        <Path
          d="M5 8h14l-1 11.5a1.5 1.5 0 0 1-1.5 1.4h-9a1.5 1.5 0 0 1-1.5-1.4ZM9 10.5V7a3 3 0 0 1 6 0v3.5"
          {...stroke}
        />
      ) : null}
      {category === 'other' ? (
        <>
          <Path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" {...stroke} />
          <Circle cx={12} cy={10} r={2.3} {...stroke} />
        </>
      ) : null}
    </Svg>
  );
}
