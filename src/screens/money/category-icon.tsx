import type { ColorValue } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import type { ExpenseCategory } from '@/features/money';

type Props = {
  category: ExpenseCategory;
  color: ColorValue;
  fill?: ColorValue;
  size?: number;
};

export function CategoryIcon({ category, color, fill = 'none', size = 24 }: Props) {
  const stroke = {
    stroke: color,
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {category === 'food' ? (
        <>
          <Path d="M14.5 3.5 11 10M19 4.5 14 10" fill="none" {...stroke} />
          <Path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z" fill={fill} {...stroke} />
        </>
      ) : null}
      {category === 'transport' ? (
        <>
          <Rect x={4} y={3.5} width={16} height={14} rx={4} fill={fill} {...stroke} />
          <Path d="M4 10.5h16M8 14h.01M16 14h.01M7.5 17.5V20M16.5 17.5V20" fill="none" {...stroke} />
        </>
      ) : null}
      {category === 'stay' ? (
        <>
          <Rect x={3.5} y={11} width={17} height={5.5} rx={2} fill={fill} {...stroke} />
          <Rect x={6} y={7.5} width={5} height={3.5} rx={1.5} fill={fill} {...stroke} />
          <Path d="M3.5 5.5v13M20.5 16.5v2" fill="none" {...stroke} />
        </>
      ) : null}
      {category === 'tickets' ? (
        <>
          <Path
            d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-2a2.5 2.5 0 0 0 0-5Z"
            fill={fill}
            {...stroke}
          />
          <Path d="M14 8.5v7" fill="none" strokeDasharray="1 3" {...stroke} />
        </>
      ) : null}
      {category === 'shopping' ? (
        <>
          <Path d="M5 8h14l-1 11.5a1.5 1.5 0 0 1-1.5 1.4h-9a1.5 1.5 0 0 1-1.5-1.4Z" fill={fill} {...stroke} />
          <Path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" fill="none" {...stroke} />
        </>
      ) : null}
      {category === 'other' ? (
        <Path d="m12 3.5 2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2Z" fill={fill} {...stroke} />
      ) : null}
    </Svg>
  );
}
