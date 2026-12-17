import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';

import {
  usePickPlace,
  usePlaceSearch,
  type Place,
  type PlaceCategory,
  type PlaceSuggestion,
} from '@/features/planning';
import { newId } from '@/lib/ids';
import { ChipGroup, Skeleton, Text, TextField, space, toast, useTheme } from '@/ui';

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
  near?: { lat: number; lng: number; country?: string };
  onPick: (place: Place) => void;
};

type RowProps = {
  title: string;
  detail: string;
  category: PlaceCategory;
  isBusy?: boolean;
  onPress: () => void;
};

function Row({ title, detail, category, isBusy, onPress }: RowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: isBusy }}
      onPress={onPress}
      disabled={isBusy}
      style={({ pressed }) => [styles.row, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
    >
      <PlaceTile category={category} />
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {detail}
        </Text>
      </View>
      {isBusy ? <ActivityIndicator color={colors.primary} /> : null}
    </Pressable>
  );
}

export function PlacePicker({ city, places, planned, near, onPick }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all');
  const [session, setSession] = useState(newId);
  const search = usePlaceSearch(query, session, near);
  const pick = usePickPlace();
  const typed = query.trim();
  const local = places.filter((place) => plain(place.city) === plain(city) || planned.has(place.id));
  const shown = local.filter(
    (place) =>
      (category === 'all' || place.category === category) && plain(place.name).includes(plain(typed)),
  );
  const known = new Set(shown.map((place) => place.id));
  const found = (search.data ?? []).filter((suggestion) => !known.has(suggestion.id));
  const isSearching = typed.length >= 2;

  const choose = (suggestion: PlaceSuggestion) =>
    pick.mutate(
      { id: suggestion.id, session },
      {
        onSuccess: (place) => {
          setSession(newId());
          onPick(place);
        },
        onError: () => toast("Couldn't open that place. Please try again.", { isError: true }),
      },
    );

  const more = () => {
    if (!isSearching) return null;
    if (search.isPending) return <Skeleton height={64} />;
    if (search.isError) {
      return (
        <Text tone="muted" style={styles.center}>
          {search.error.message}
        </Text>
      );
    }
    if (found.length === 0) {
      return shown.length === 0 ? (
        <Text tone="muted" style={styles.center}>
          No places match “{typed}”.
        </Text>
      ) : null;
    }
    return (
      <View style={styles.more}>
        <Text variant="caption" tone="muted">
          More places · results from {found[0]?.id.startsWith('tomtom:') ? 'TomTom' : 'Google'}
        </Text>
        {found.map((suggestion) => (
          <Row
            key={suggestion.id}
            title={suggestion.name}
            detail={suggestion.address}
            category="other"
            isBusy={pick.isPending && pick.variables?.id === suggestion.id}
            onPress={() => choose(suggestion)}
          />
        ))}
      </View>
    );
  };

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
            placeholder="Search any place"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {local.length > 0 ? (
            <ChipGroup
              options={filters}
              selected={[category]}
              onChange={([value]) => value && setCategory(value)}
            />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        isSearching ? undefined : (
          <Text tone="muted" style={styles.center}>
            Type a name, like “Kep Crab Market”.
          </Text>
        )
      }
      ListFooterComponent={more() ?? undefined}
      renderItem={({ item }) => {
        const day = planned.get(item.id);
        return (
          <Row
            title={item.name}
            detail={`${categories[item.category].label}${day ? ` · Planned on day ${day}` : ''}`}
            category={item.category}
            onPress={() => onPick(item)}
          />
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
  more: {
    gap: space.sm,
    marginTop: space.md,
  },
  center: {
    textAlign: 'center',
    paddingVertical: space.xl,
  },
});
