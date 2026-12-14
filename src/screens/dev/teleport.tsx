import { router } from 'expo-router';
import { Pressable, SectionList, StyleSheet, View } from 'react-native';

import { usePlaces, type Place } from '@/features/planning';
import { useDemoPosition } from '@/lib/demo-position';
import { PlaceTile } from '@/screens/stop/place-tile';
import { Button, Icon, Skeleton, Text, space, toast, useTheme } from '@/ui';

const nudge = 0.00018;

export function Teleport() {
  const { colors } = useTheme();
  const places = usePlaces();
  const { teleport, setTeleport } = useDemoPosition();

  if (!places.data) return <Skeleton height={200} />;

  const cities = [...new Set(places.data.map((place) => place.city))];
  const sections = cities.map((city) => ({
    title: city,
    data: places.data.filter((place) => place.city === city),
  }));
  const go = (place: Place) => {
    setTeleport({ placeId: place.id, lat: place.lat + nudge, lng: place.lng });
    toast(`Teleported to ${place.name}`);
    router.back();
  };

  return (
    <SectionList
      sections={sections}
      keyExtractor={(place) => place.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text variant="callout" tone="muted">
            Pretend you are standing about 20 m from a place. Your position stays until you clear it, and it
            wins over the walk.
          </Text>
          {teleport ? (
            <Button
              title="Clear teleport"
              variant="secondary"
              onPress={() => {
                setTeleport(undefined);
                toast('Back to the walk');
              }}
            />
          ) : null}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text variant="headline" style={[styles.section, { backgroundColor: colors.bg }]}>
          {section.title}
        </Text>
      )}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Teleport to ${item.name}`}
          onPress={() => go(item)}
          style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
        >
          <PlaceTile category={item.category} size={36} />
          <Text variant="body" style={styles.grow}>
            {item.name}
          </Text>
          {teleport?.placeId === item.id ? (
            <Icon name={{ ios: 'location.fill', android: 'my_location' }} size={18} color={colors.primary} />
          ) : null}
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: space.lg,
    paddingBottom: space.xxxl,
  },
  header: {
    gap: space.md,
    marginBottom: space.md,
  },
  section: {
    paddingVertical: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  grow: {
    flex: 1,
  },
});
