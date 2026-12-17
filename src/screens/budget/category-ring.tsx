import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { BudgetState, ExpenseCategory } from '@/features/money';
import { CategoryIcon } from '@/screens/money/category-icon';
import { useTheme } from '@/ui';

import { useStateColor } from './state';

type Props = {
  category: ExpenseCategory;
  ratio: number;
  state: BudgetState;
  size?: number;
};

const stroke = 3;

export function CategoryRing({ category, ratio, state, size = 44 }: Props) {
  const { colors } = useTheme();
  const color = useStateColor(state);
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  const filled = state === 'none' ? 0 : Math.min(Math.max(ratio, 0), 1);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={styles.ring}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.fill} strokeWidth={stroke} fill="none" />
        {filled > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${length * filled} ${length}`}
            fill="none"
          />
        ) : null}
      </Svg>
      <View style={styles.center}>
        <CategoryIcon
          category={category}
          color={state === 'over' ? colors.danger : colors.text}
          fill={state === 'over' ? colors.fill : colors.primarySoft}
          size={size * 0.46}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    transform: [{ rotate: '-90deg' }],
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
