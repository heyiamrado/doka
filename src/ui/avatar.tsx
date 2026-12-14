import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Text } from './text';
import { radius, useTheme } from './theme';

type Person = { name: string; photo?: string };

type AvatarProps = Person & { size?: number };

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');

export function Avatar({ name, photo, size = 40 }: AvatarProps) {
  const { colors } = useTheme();
  const shape = { width: size, height: size, borderRadius: radius.pill };
  if (photo) return <Image source={photo} style={shape} accessibilityLabel={name} />;
  return (
    <View accessibilityLabel={name} style={[shape, styles.center, { backgroundColor: colors.primarySoft }]}>
      <Text variant="caption" tone="primary" style={{ fontSize: size * 0.38, lineHeight: size * 0.5 }}>
        {initials(name)}
      </Text>
    </View>
  );
}

type StackProps = {
  people: Person[];
  max?: number;
  size?: number;
};

export function AvatarStack({ people, max = 4, size = 32 }: StackProps) {
  const { colors } = useTheme();
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  const ring = {
    borderWidth: 2,
    borderColor: colors.surface,
    borderRadius: radius.pill,
    marginLeft: -size / 4,
  };
  return (
    <View
      style={[styles.row, { paddingLeft: size / 4 }]}
      accessibilityLabel={people.map((person) => person.name).join(', ')}
    >
      {shown.map((person) => (
        <View key={person.name} style={ring}>
          <Avatar {...person} size={size} />
        </View>
      ))}
      {extra > 0 ? (
        <View style={ring}>
          <Avatar name={`+ ${extra}`} size={size} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
  },
});
