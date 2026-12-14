import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import type { Place, PlaceCategory } from '@/features/planning';
import { ChipGroup, EmptyState, Text, TextField, space, useTheme } from '@/ui';

import { categories } from './category';
import { PlaceTile } from './place-tile';

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const filters: { value: PlaceCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  ...Object.entries(categories)
    .filter(([value]) => value !== 'other')
    .map(([value, { label }]) => ({ value: value as PlaceCategory, label })),
];

type Props = {
  city: string;
  places: Place[];
  planned: Map<string, number>;
  onPick: (place: Place) => void;
};

export function PlacePicker({ city, places, planned, onPick }: Props) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all');
  const local = places.filter((place) => plain(place.city) === plain(city));
  const shown = local.filter(
    (place) =>
      (category === 'all' || place.category === category) && plain(place.name).includes(plain(query.trim())),
  );

  if (local.length === 0) {
    return (
      <EmptyState
        title={`No places for ${city} yet`}
        message="Demo places cover Kampot, Paris and Bali. Real search arrives with the backend."
        pose="shy"
      />
    );
  }

  return (
    <FlatList
      data={shown}
      keyExtractor={(place) => place.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <TextField
            label={`Places in ${city}`}
            icon={{ ios: 'magnifyingglass', android: 'search' }}
            placeholder="Search by name"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          <ChipGroup
            options={filters}
            selected={[category]}
            onChange={([value]) => value && setCategory(value)}
          />
        </View>
      }
      ListEmptyComponent={
        <Text tone="muted" style={styles.center}>
          No places match “{query.trim()}”.
        </Text>
      }
      renderItem={({ item }) => {
        const day = planned.get(item.id);
        return (
          <Pressable
            accessibilityRole="button"
            onPress={() => onPick(item)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <PlaceTile category={item.category} />
            <View style={styles.text}>
              <Text variant="headline" numberOfLines={1}>
                {item.name}
              </Text>
              <Text variant="caption" tone="muted">
                {categories[item.category].label}
                {day ? ` · Planned on day ${day}` : ''}
              </Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: space.lg,
    gap: space.sm,
  },
  header: {
    gap: space.md,
    marginBottom: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  center: {
    textAlign: 'center',
    paddingVertical: space.xl,
  },
});
