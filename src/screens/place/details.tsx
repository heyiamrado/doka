import { Linking, Pressable, StyleSheet, View } from 'react-native';

import type { Place } from '@/features/planning';
import { Card, Icon, Text, space, useTheme, type IconName } from '@/ui';

import { AddressLines, hasAddress } from './address-lines';

type Line = { icon: IconName; label: string; value: string; url?: string };

const linesOf = (place: Place): Line[] => {
  const lines: (Line | undefined)[] = [
    place.address
      ? {
          icon: { ios: 'mappin.and.ellipse', android: 'location_on' },
          label: 'Address',
          value: place.address,
        }
      : undefined,
    place.phone
      ? {
          icon: { ios: 'phone.fill', android: 'call' },
          label: 'Phone',
          value: place.phone,
          url: `tel:${place.phone.replace(/[^\d+]/g, '')}`,
        }
      : undefined,
    place.website
      ? {
          icon: { ios: 'globe', android: 'language' },
          label: 'Website',
          value: place.website.replace(/^https?:\/\//, ''),
          url: place.website,
        }
      : undefined,
    place.hours?.length
      ? { icon: { ios: 'clock', android: 'schedule' }, label: 'Opening hours', value: place.hours.join('\n') }
      : undefined,
    place.link
      ? {
          icon: { ios: 'map', android: 'map' },
          label: 'Google Maps',
          value: 'Open the original pin',
          url: place.link,
        }
      : undefined,
  ];
  return lines.filter((line): line is Line => !!line);
};

export function PlaceDetails({ place }: { place: Place }) {
  const { colors } = useTheme();
  const lines = linesOf(place);
  const hasParts = hasAddress(place);
  if (lines.length === 0 && !hasParts) return null;
  return (
    <Card>
      <Text variant="headline">Details</Text>
      {hasParts ? <AddressLines address={place} /> : null}
      {lines.map((line) => {
        const body = (
          <>
            <Icon name={line.icon} size={18} color={colors.primary} />
            <View style={styles.grow}>
              <Text variant="caption" tone="muted">
                {line.label}
              </Text>
              <Text variant="body" tone={line.url ? 'primary' : 'default'}>
                {line.value}
              </Text>
            </View>
          </>
        );
        return line.url ? (
          <Pressable
            key={line.label}
            accessibilityRole="link"
            accessibilityLabel={`${line.label}: ${line.value}`}
            onPress={() => Linking.openURL(line.url ?? '')}
            style={({ pressed }) => [styles.line, { opacity: pressed ? 0.6 : 1 }]}
          >
            {body}
          </Pressable>
        ) : (
          <View key={line.label} style={styles.line}>
            {body}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    paddingVertical: space.sm,
  },
  grow: {
    flex: 1,
    gap: 2,
  },
});
