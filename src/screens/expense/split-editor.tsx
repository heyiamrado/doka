import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { checkSplit, type SplitInput, type SplitMethod } from '@/features/money';
import type { Member } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { Avatar, Icon, SegmentedControl, Text, radius, space, type, useTheme } from '@/ui';

export const methods: { value: SplitMethod; label: string }[] = [
  { value: 'equal', label: 'Equal' },
  { value: 'exact', label: 'Exact' },
  { value: 'percent', label: '%' },
  { value: 'shares', label: 'Shares' },
];

type Props = {
  members: Member[];
  method: SplitMethod;
  included: string[];
  values: Record<string, string>;
  amount: number;
  currency: string;
  split: SplitInput;
  onMethod: (method: SplitMethod) => void;
  onToggle: (id: string) => void;
  onValue: (id: string, text: string) => void;
};

function summary(amount: number, currency: string, split: SplitInput) {
  const { isValid, remaining } = checkSplit(amount, split);
  if (split.method === 'equal') {
    const count = split.memberIds.length;
    if (count === 0) return { text: 'Pick at least one person', isValid };
    return { text: `Each pays ${formatMoney(Math.ceil(amount / count), currency)}`, isValid };
  }
  if (split.method === 'exact') {
    if (remaining === 0) return { text: 'All assigned', isValid };
    const left = formatMoney(Math.abs(remaining), currency);
    return { text: remaining > 0 ? `${left} left to assign` : `${left} too much`, isValid };
  }
  if (split.method === 'percent') {
    if (isValid) return { text: 'Adds up to 100%', isValid };
    const left = Math.round(Math.abs(remaining) * 100) / 100;
    return { text: remaining > 0 ? `${left}% left to assign` : `${left}% too much`, isValid };
  }
  const total = Object.values(split.shares).reduce((sum, value) => sum + value, 0);
  if (!isValid) return { text: 'Give someone at least one share', isValid };
  return { text: `1 share = ${formatMoney(Math.floor(amount / total), currency)}`, isValid };
}

export function SplitEditor(props: Props) {
  const { colors } = useTheme();
  const { members, method, included, values, amount, currency, split, onMethod, onToggle, onValue } = props;
  const line = summary(amount, currency, split);
  const placeholder = method === 'exact' ? '0' : method === 'percent' ? '0%' : '0';

  return (
    <View style={styles.editor}>
      <SegmentedControl options={methods} value={method} onChange={onMethod} />
      <View style={[styles.list, { backgroundColor: colors.surface }]}>
        {members.map((member) => {
          const isIn = included.includes(member.id);
          return (
            <View key={member.id} style={styles.row}>
              <Avatar name={member.name} size={36} />
              <Text variant="body" numberOfLines={1} style={styles.name}>
                {member.name}
              </Text>
              {method === 'equal' ? (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={member.name}
                  accessibilityState={{ checked: isIn }}
                  hitSlop={10}
                  onPress={() => {
                    Haptics.selectionAsync();
                    onToggle(member.id);
                  }}
                  style={[
                    styles.check,
                    { backgroundColor: isIn ? colors.primary : 'transparent', borderColor: colors.primary },
                  ]}
                >
                  {isIn ? (
                    <Icon name={{ ios: 'checkmark', android: 'check' }} size={16} color={colors.onPrimary} />
                  ) : null}
                </Pressable>
              ) : (
                <TextInput
                  accessibilityLabel={`${member.name} ${methods.find((item) => item.value === method)?.label}`}
                  value={values[member.id] ?? ''}
                  onChangeText={(text) => onValue(member.id, text)}
                  placeholder={placeholder}
                  placeholderTextColor={colors.textMuted}
                  keyboardType={method === 'shares' ? 'number-pad' : 'decimal-pad'}
                  selectTextOnFocus
                  style={[styles.input, type.headline, { color: colors.text, backgroundColor: colors.fill }]}
                />
              )}
            </View>
          );
        })}
      </View>
      <Text variant="callout" tone={line.isValid ? 'primary' : 'warning'} accessibilityLiveRegion="polite">
        {line.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  editor: {
    gap: space.md,
  },
  list: {
    padding: space.md,
    gap: space.md,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  name: {
    flex: 1,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    width: 110,
    height: 40,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    textAlign: 'right',
  },
});
