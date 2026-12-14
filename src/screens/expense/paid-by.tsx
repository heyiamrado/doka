import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import type { Member } from '@/features/planning';
import { Avatar, Text, radius, space, useTheme } from '@/ui';

type Props = {
  members: Member[];
  value: string;
  meId?: string;
  onChange: (id: string) => void;
};

export function PaidBy({ members, value, meId, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
    >
      {members.map((member) => {
        const isActive = member.id === value;
        const name = member.id === meId ? 'You' : (member.name.split(' ')[0] ?? member.name);
        return (
          <Pressable
            key={member.id}
            accessibilityRole="radio"
            accessibilityLabel={member.id === meId ? `${member.name}, you` : member.name}
            accessibilityState={{ checked: isActive }}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(member.id);
            }}
            style={[styles.chip, { backgroundColor: isActive ? colors.primary : colors.fill }]}
          >
            <Avatar name={member.name} size={28} />
            <Text variant="callout" tone={isActive ? 'onPrimary' : 'default'} style={styles.label}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
  },
  row: {
    gap: space.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.xs,
    paddingLeft: space.xs,
    paddingRight: space.md,
    borderRadius: radius.pill,
  },
  label: {
    fontWeight: '600',
  },
});
