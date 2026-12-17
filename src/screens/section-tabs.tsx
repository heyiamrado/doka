import { Pressable, StyleSheet, View } from 'react-native';

import { Text, space, useTheme } from '@/ui';

type Props = {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
};

export function SectionTabs({ options, value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]} accessibilityRole="tablist">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(option.value)}
            style={styles.tab}
          >
            <Text
              variant="callout"
              numberOfLines={1}
              style={{
                color: isActive ? colors.text : colors.textMuted,
                fontWeight: isActive ? '600' : '400',
              }}
            >
              {option.label}
            </Text>
            <View style={[styles.line, { backgroundColor: isActive ? colors.primary : 'transparent' }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: space.sm,
    gap: space.sm,
  },
  line: {
    alignSelf: 'stretch',
    height: 2,
    borderRadius: 1,
    marginHorizontal: space.xs,
  },
});
