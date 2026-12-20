import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { usePosition } from '@/features/journey';
import {
  placeLine,
  usePickPlace,
  usePastedSpot,
  usePlaceSearch,
  useRecentPlaces,
  type Area,
  type Place,
  type PlaceCategory,
  type PlaceSuggestion,
} from '@/features/planning';
import { newId } from '@/lib/ids';
import { Button, Skeleton, Text, TextField, space, toast, useTheme } from '@/ui';

import { DistanceTag, useDistanceFrom } from './distance-tag';
import { MapPick } from './map-pick';

import { categories } from './category';
import { PlaceTile } from './place-tile';

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const isOwn = (id: string) => id.startsWith('doka:') || id.startsWith('osm:');

const tagOf = (id: string) => {
  if (id.startsWith('doka:')) return 'Added by travellers';
  if (id.startsWith('osm:')) return 'OpenStreetMap';
  return undefined;
};

const sourceOf = (id: string) => {
  if (id.startsWith('tomtom:')) return 'TomTom';
  if (id.startsWith('place-')) return 'demo places';
  return 'Google';
};

const phnomPenh = { lat: 11.5564, lng: 104.9282 };

type Props = {
  places: Place[];
  planned: Map<string, number>;
  area?: Area;
  onPick: (place: Place) => void;
};

type RowProps = {
  title: string;
  detail: string;
  category: PlaceCategory;
  metres?: number;
  isBusy?: boolean;
  onPress: () => void;
};

function Row({ title, detail, category, metres, isBusy, onPress }: RowProps) {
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
        <Text variant="caption" tone="muted" numberOfLines={2}>
          {detail}
        </Text>
      </View>
      {isBusy ? <ActivityIndicator color={colors.primary} /> : <DistanceTag metres={metres} />}
    </Pressable>
  );
}

export function PlacePicker({ places, planned, area, onPick }: Props) {
  const [query, setQuery] = useState('');
  const [session, setSession] = useState(newId);
  const position = usePosition();
  const pasted = usePastedSpot(query, position ?? area);
  const search = usePlaceSearch(pasted.isLink ? '' : query, session, area);
  const pick = usePickPlace();
  const [map, setMap] = useState<{ name?: string; start?: { lat: number; lng: number } }>();
  const distanceTo = useDistanceFrom();
  const recent = useRecentPlaces();
  const take = (place: Place) => {
    recent.add(place);
    onPick(place);
  };
  const typed = query.trim();
  const shown = places.filter((place) => planned.has(place.id) && plain(place.name).includes(plain(typed)));
  const planIds = new Set(shown.map((place) => place.id));
  const recents = recent.places.filter(
    (place) => !planIds.has(place.id) && plain(place.name).includes(plain(typed)),
  );
  const known = new Set([...planIds, ...recents.map((place) => place.id)]);
  const found = (search.data ?? []).filter((suggestion) => !known.has(suggestion.id));
  const isSearching = typed.length >= 2;

  const choose = (suggestion: PlaceSuggestion) =>
    pick.mutate(
      { id: suggestion.id, session },
      {
        onSuccess: (place) => {
          setSession(newId());
          take(place);
        },
        onError: () => toast("Couldn't open that place. Please try again.", { isError: true }),
      },
    );

  const results = () => {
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
    const source = found.find((suggestion) => !isOwn(suggestion.id));
    return (
      <>
        <Text variant="caption" tone="muted">
          {shown.length ? 'More places' : 'Places'}
          {source ? ` · results from ${sourceOf(source.id)}` : ''}
        </Text>
        {found.map((suggestion) => (
          <Row
            key={suggestion.id}
            title={suggestion.name}
            detail={
              tagOf(suggestion.id)
                ? `${suggestion.address || 'Nearby'} · ${tagOf(suggestion.id)}`
                : suggestion.address
            }
            category="other"
            metres={
              suggestion.lat !== undefined && suggestion.lng !== undefined
                ? distanceTo({ lat: suggestion.lat, lng: suggestion.lng })
                : undefined
            }
            isBusy={pick.isPending && pick.variables?.id === suggestion.id}
            onPress={() => choose(suggestion)}
          />
        ))}
      </>
    );
  };

  const history = () =>
    recents.length ? (
      <View style={styles.more}>
        <View style={styles.title}>
          <Text variant="caption" tone="muted">
            Recent
          </Text>
          {isSearching ? null : <Button title="Clear" variant="ghost" size="sm" onPress={recent.clear} />}
        </View>
        {recents.map((place) => (
          <Row
            key={place.id}
            title={place.name}
            detail={`${categories[place.category].label} · ${placeLine(place) || place.city}`}
            category={place.category}
            metres={distanceTo(place)}
            onPress={() => take(place)}
          />
        ))}
      </View>
    ) : null;

  const link = () => {
    if (pasted.isOpening) return <Skeleton height={64} />;
    if (pasted.spot) {
      const { lat, lng, name, code } = pasted.spot;
      const source = code
        ? `Plus Code${pasted.spot.address ? ` in ${pasted.spot.address}` : ''}`
        : 'From your map link';
      return (
        <Row
          title={name ?? code ?? 'Spot from your map link'}
          detail={
            pasted.spot.isExact === false
              ? `${source} · near ${pasted.spot.address?.split(', ').at(-1) ?? 'the town'}, you’ll set the pin`
              : `${source} · ${pasted.spot.address ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`}`
          }
          category="other"
          metres={distanceTo({ lat, lng })}
          onPress={() => setMap({ name, start: { lat, lng } })}
        />
      );
    }
    return (
      <Text tone="muted" style={styles.center}>
        Couldn’t read a place from that. Paste a Google Maps link, coordinates like “10.4833, 104.3167”, or a
        Plus Code with its town like “J59F+GJ Kampot”.
      </Text>
    );
  };

  const more = () =>
    pasted.isLink ? (
      <View style={styles.more}>{link()}</View>
    ) : isSearching ? (
      <View style={styles.more}>
        {history()}
        {results()}
        <Row
          title={`Add “${typed}” as a new place`}
          detail="Can’t find it? Put it on the map for everyone"
          category="other"
          onPress={() => setMap({ name: typed })}
        />
      </View>
    ) : null;

  return (
    <>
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
              label="Find a place"
              icon={{ ios: 'magnifyingglass', android: 'search' }}
              clearable
              placeholder="Search, paste a map link or Plus Code"
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              returnKeyType="search"
            />
            <Button
              title="Pick on map"
              variant="secondary"
              size="sm"
              icon={{ ios: 'map', android: 'map' }}
              onPress={() => setMap({})}
            />
          </View>
        }
        ListEmptyComponent={
          isSearching || recents.length ? undefined : (
            <Text tone="muted" style={styles.center}>
              Type a name, like “Kep Crab Market”.
            </Text>
          )
        }
        ListFooterComponent={(isSearching ? more() : history()) ?? undefined}
        renderItem={({ item }) => {
          const day = planned.get(item.id);
          return (
            <Row
              title={item.name}
              detail={`${categories[item.category].label}${day ? ` · Planned on day ${day}` : ''}`}
              category={item.category}
              metres={distanceTo(item)}
              onPress={() => take(item)}
            />
          );
        }}
      />
      {map ? (
        <MapPick
          start={map.start ?? area ?? phnomPenh}
          area={area}
          name={map.name}
          onClose={() => setMap(undefined)}
          onPick={(place) => {
            setMap(undefined);
            take(place);
          }}
        />
      ) : null}
    </>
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
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
