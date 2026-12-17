import { getDistance } from 'geolib';
import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useDebounce } from 'use-debounce';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  useAddPlace,
  nextLookup,
  useNearbyPlaces,
  usePastedSpot,
  usePlaceSearch,
  usePickPlace,
  useSimilarPlaces,
  type Place,
  type PlaceCategory,
  type Area,
  type PlaceSuggestion,
} from '@/features/planning';
import { usePlaceName } from '@/lib/geocode';
import { newId } from '@/lib/ids';
import { formatDistance } from '@/lib/units';
import {
  Button,
  ChipGroup,
  Icon,
  MapButton,
  Skeleton,
  PickMap,
  Text,
  TextField,
  radius,
  shadow,
  space,
  toast,
  useTheme,
  type LatLng,
  type PickSpot,
} from '@/ui';

import { DistanceTag, useDistanceFrom } from './distance-tag';
import { KindPicker } from './kind-picker';
import { SimilarList } from './similar-list';

type Props = {
  start: LatLng;
  area?: Area;
  name?: string;
  onClose: () => void;
  onPick: (place: Place) => void;
};

const sizes = [
  { value: '150', label: '150 m' },
  { value: '500', label: '500 m' },
  { value: '1000', label: '1 km' },
  { value: '2000', label: '2 km' },
];

const zoomFor: Record<number, number> = { 150: 16.5, 500: 15, 1000: 14, 2000: 13 };

const snap = (point: LatLng) => ({ lat: Number(point.lat.toFixed(4)), lng: Number(point.lng.toFixed(4)) });

export function MapPick({ start, area, name: typed, onClose, onPick }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [center, setCenter] = useState(start);
  const [settled] = useDebounce(center, 700);
  const [seen, setSeen] = useState<LatLng>();
  const [lookup, setLookup] = useState<LatLng>();
  if (settled !== seen) {
    setSeen(settled);
    setLookup(nextLookup(lookup, settled));
  }
  const [picked, setPicked] = useState<PlaceSuggestion>();
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<LatLng & { zoom?: number }>();
  const [radius, setRadius] = useState(150);
  const pasted = usePastedSpot(query, center);
  const [isNew, setNew] = useState(typed !== undefined);
  const [name, setName] = useState(typed ?? '');
  const [category, setCategory] = useState<PlaceCategory>();
  const [session] = useState(newId);
  const city = usePlaceName(center);
  const nearby = useNearbyPlaces(isNew || !lookup ? undefined : snap(lookup), radius);
  const search = usePlaceSearch(pasted.isLink ? '' : query, session, area ?? { ...start, countries: [] });
  const isSearching = query.trim().length >= 2;
  const pick = usePickPlace();
  const similar = useSimilarPlaces();
  const [matches, setMatches] = useState<Place[]>();
  const add = useAddPlace();
  const distanceTo = useDistanceFrom();
  const isSaving = similar.isPending || add.isPending;
  const places = (nearby.data ?? []).slice(0, 10);
  const shown = picked && !places.some((item) => item.id === picked.id) ? [...places, picked] : places;
  const spots: PickSpot[] = shown.flatMap((item, index) =>
    item.lat !== undefined && item.lng !== undefined
      ? [{ id: item.id, lat: item.lat, lng: item.lng, mark: String(index + 1), label: item.name }]
      : [],
  );
  const select = (id?: string) => setPicked(shown.find((item) => item.id === id));
  const fromPin = (item: PlaceSuggestion) =>
    item.lat !== undefined && item.lng !== undefined
      ? getDistance(center, { lat: item.lat, lng: item.lng })
      : item.distance;
  const take = (item: PlaceSuggestion) => {
    Keyboard.dismiss();
    setQuery('');
    if (item.lat === undefined || item.lng === undefined) return choose(item.id);
    setPicked(item);
  };

  const choose = (id: string) =>
    pick.mutate(
      { id, session },
      {
        onSuccess: onPick,
        onError: () => toast("Couldn't open that place. Please try again.", { isError: true }),
      },
    );

  const create = () => {
    if (!category) return;
    add.mutate(
      { name: name.trim(), city, category, lat: center.lat, lng: center.lng },
      {
        onSuccess: (place) => {
          toast(`${place.name} added to the map`);
          onPick(place);
        },
        onError: (error) => toast(error.message, { isError: true }),
      },
    );
  };

  const save = () =>
    matches?.length
      ? create()
      : similar.mutate(
          { name: name.trim(), spot: center },
          {
            onSuccess: (found) => (found.length ? setMatches(found) : create()),
            onError: create,
          },
        );

  const list = () => {
    if (nearby.isPending) return <Skeleton height={56} />;
    if (nearby.isError) {
      return (
        <Text variant="callout" tone="muted">
          {nearby.error.message}
        </Text>
      );
    }
    if (places.length === 0) {
      return (
        <Text variant="callout" tone="muted">
          Nothing known right here yet. Move the map, or add it as a new place.
        </Text>
      );
    }
    return places.map((item, index) => (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        accessibilityLabel={`${index + 1}. ${item.name}. Shows it on the map`}
        onPress={() => setPicked(item)}
        style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
      >
        <View style={[styles.mark, { backgroundColor: colors.primarySoft }]}>
          <Text variant="caption" tone="primary" style={styles.bold}>
            {index + 1}
          </Text>
        </View>
        <View style={styles.grow}>
          <Text variant="headline" numberOfLines={1}>
            {item.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {formatDistance(fromPin(item) ?? 0)} from the pin
            {item.id.startsWith('doka:') ? ' · Added by travellers' : ''}
          </Text>
        </View>
        <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} size={16} color={colors.textMuted} />
      </Pressable>
    ));
  };

  const goTo = (spot: LatLng & { name?: string }) => {
    Keyboard.dismiss();
    const point = { lat: spot.lat, lng: spot.lng };
    setQuery('');
    setPicked(undefined);
    setFocus(point);
    setCenter(point);
    if (spot.name) {
      setName(spot.name);
      setNew(true);
    }
  };

  const linked = () => {
    if (pasted.isOpening) return <ActivityIndicator color={colors.primary} style={styles.wait} />;
    if (!pasted.spot) {
      return (
        <Text variant="callout" tone="muted" style={styles.note}>
          Couldn’t read a place from that. Paste a Google Maps link, coordinates like “10.4833, 104.3167”, or
          a Plus Code with its town like “J59F+GJ Kampot”.
        </Text>
      );
    }
    const spot = pasted.spot;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go to the spot from your map link"
        onPress={() => goTo(spot)}
        style={({ pressed }) => [styles.hit, { borderColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
      >
        <Icon name={{ ios: 'link', android: 'link' }} size={22} color={colors.primary} />
        <View style={styles.grow}>
          <Text variant="headline" numberOfLines={1}>
            {spot.name ?? spot.code ?? 'Go to this spot'}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={2}>
            {spot.code ? `Plus Code${spot.address ? ` in ${spot.address}` : ''}` : 'From your map link'} ·{' '}
            {spot.code ? '' : spot.address ? `${spot.address} · ` : ''}
            {spot.lat.toFixed(5)}, {spot.lng.toFixed(5)}
          </Text>
        </View>
      </Pressable>
    );
  };

  const found = () => {
    if (pasted.isLink) return linked();
    if (search.isPending || (search.isFetching && !search.data?.length)) {
      return <ActivityIndicator color={colors.primary} style={styles.wait} />;
    }
    if (search.isError) {
      return (
        <Text variant="callout" tone="muted" style={styles.note}>
          {search.error.message}
        </Text>
      );
    }
    if (!search.data?.length) {
      return (
        <Text variant="callout" tone="muted" style={styles.note}>
          Nothing found. Move the pin there and add it as a new place.
        </Text>
      );
    }
    return search.data.map((item) => {
      const metres = fromPin(item);
      return (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`${item.name}. Shows it on the map`}
          onPress={() => take(item)}
          style={({ pressed }) => [styles.hit, { borderColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
        >
          <Icon
            name={{ ios: 'mappin.circle.fill', android: 'location_on' }}
            size={22}
            color={colors.primary}
          />
          <View style={styles.grow}>
            <Text variant="headline" numberOfLines={1}>
              {item.name}
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={2}>
              {item.address}
            </Text>
          </View>
          {metres === undefined ? null : (
            <Text variant="caption" tone="muted">
              {formatDistance(metres)}
            </Text>
          )}
        </Pressable>
      );
    });
  };

  const confirm = (place: PlaceSuggestion) => (
    <>
      <View style={styles.head}>
        <View style={styles.grow}>
          <Text variant="title" numberOfLines={2}>
            {place.name}
          </Text>
          <Text variant="callout" tone="muted" numberOfLines={2}>
            {place.address || city}
          </Text>
        </View>
        <DistanceTag
          metres={
            place.lat !== undefined && place.lng !== undefined
              ? distanceTo({ lat: place.lat, lng: place.lng })
              : undefined
          }
        />
      </View>
      <Button
        title="Add this stop"
        icon={{ ios: 'plus', android: 'add' }}
        onPress={() => choose(place.id)}
        loading={pick.isPending}
      />
      <Button title="Not this one" variant="ghost" onPress={() => setPicked(undefined)} />
    </>
  );

  const form = () => (
    <>
      <Text variant="headline">New place at the pin</Text>
      <TextField
        label="Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setMatches(undefined);
        }}
        placeholder="Bamboo Café"
        autoCapitalize="words"
      />
      <KindPicker value={category} onChange={setCategory} />
      {matches?.length ? <SimilarList places={matches} from={center} onUse={onPick} /> : null}
      <View style={styles.actions}>
        {typed === undefined ? (
          <Button title="Cancel" variant="ghost" onPress={() => setNew(false)} style={styles.grow} />
        ) : null}
        <Button
          title={matches?.length ? 'No, add mine' : 'Save place'}
          onPress={save}
          loading={isSaving}
          disabled={name.trim().length < 2 || !category}
          style={styles.grow}
        />
      </View>
    </>
  );

  const browse = () => (
    <>
      <View style={styles.title}>
        <Text variant="headline">Places within {formatDistance(radius)}</Text>
        {nearby.isFetching && !nearby.isPending ? <ActivityIndicator color={colors.primary} /> : null}
      </View>
      {city ? (
        <Text variant="caption" tone="muted">
          Drag the map to look around {city}
        </Text>
      ) : null}
      <ChipGroup
        options={sizes}
        selected={[String(radius)]}
        onChange={([value]) => {
          if (!value) return;
          const size = Number(value);
          setRadius(size);
          setPicked(undefined);
          setFocus({ ...(lookup ?? center), zoom: zoomFor[size] });
        }}
      />
      <ScrollView style={styles.rows} nestedScrollEnabled keyboardShouldPersistTaps="handled">
        {list()}
      </ScrollView>
      <Button
        title="It’s not listed — add it here"
        variant="secondary"
        icon={{ ios: 'mappin.and.ellipse', android: 'add_location' }}
        onPress={() => setNew(true)}
      />
    </>
  );

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: colors.bg }]}>
        <PickMap
          start={start}
          spots={isNew ? [] : spots}
          selected={picked?.id}
          focus={focus}
          ring={lookup && !isNew ? { ...lookup, radius } : undefined}
          onMove={setCenter}
          onSelect={select}
          glyph={<Icon name={{ ios: 'mappin', android: 'location_on' }} size={20} color="#ffffff" />}
        />
        <View style={[styles.top, { top: insets.top + space.sm }]}>
          <View style={styles.bar}>
            <MapButton icon={{ ios: 'xmark', android: 'close' }} label="Close map" onPress={onClose} />
            <View style={[styles.field, { backgroundColor: colors.surface, boxShadow: shadow.sheet }]}>
              <Icon name={{ ios: 'magnifyingglass', android: 'search' }} size={18} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search, link or Plus Code"
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel="Search a place"
                style={[styles.input, { color: colors.text }]}
              />
              {query ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  hitSlop={8}
                  onPress={() => setQuery('')}
                >
                  <Icon
                    name={{ ios: 'xmark.circle.fill', android: 'cancel' }}
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
          {isSearching && !isNew ? (
            <View style={[styles.drop, { backgroundColor: colors.surface, boxShadow: shadow.sheet }]}>
              <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                {found()}
              </ScrollView>
            </View>
          ) : null}
        </View>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              boxShadow: shadow.sheet,
              marginBottom: insets.bottom + space.md,
            },
          ]}
        >
          {isNew ? form() : picked ? confirm(picked) : browse()}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  top: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    gap: space.sm,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    height: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  drop: {
    maxHeight: 320,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  hit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  wait: {
    padding: space.lg,
  },
  note: {
    padding: space.md,
  },
  card: {
    gap: space.md,
    marginHorizontal: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
  },
  rows: {
    maxHeight: 248,
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  mark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: {
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  grow: {
    flex: 1,
    gap: 2,
  },
});
