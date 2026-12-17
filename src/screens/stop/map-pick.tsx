import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  useAddPlace,
  useNearbyPlaces,
  usePickPlace,
  useSimilarPlaces,
  type Place,
  type PlaceCategory,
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

import { categories } from './category';
import { DistanceTag, useDistanceFrom } from './distance-tag';

const kinds = Object.entries(categories).map(([value, { label }]) => ({
  value: value as PlaceCategory,
  label,
}));

type Props = {
  start: LatLng;
  name?: string;
  onClose: () => void;
  onPick: (place: Place) => void;
};

const snap = (point: LatLng) => ({ lat: Number(point.lat.toFixed(4)), lng: Number(point.lng.toFixed(4)) });

export function MapPick({ start, name: typed, onClose, onPick }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [center, setCenter] = useState(start);
  const [selected, setSelected] = useState<string>();
  const [isNew, setNew] = useState(typed !== undefined);
  const [name, setName] = useState(typed ?? '');
  const [category, setCategory] = useState<PlaceCategory>();
  const [session] = useState(newId);
  const city = usePlaceName(center);
  const nearby = useNearbyPlaces(isNew ? undefined : snap(center));
  const pick = usePickPlace();
  const similar = useSimilarPlaces();
  const add = useAddPlace();
  const distanceTo = useDistanceFrom();
  const isSaving = similar.isPending || add.isPending;
  const places = (nearby.data ?? []).slice(0, 5);
  const chosen = places.find((item) => item.id === selected);
  const spots: PickSpot[] = places.flatMap((item, index) =>
    item.lat !== undefined && item.lng !== undefined
      ? [{ id: item.id, lat: item.lat, lng: item.lng, mark: String(index + 1), label: item.name }]
      : [],
  );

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
    similar.mutate(
      { name: name.trim(), spot: center },
      {
        onSuccess: (found) => {
          const [match] = found;
          if (!match) return create();
          Alert.alert(`Is it ${match.name}?`, 'A place with a similar name is already right here.', [
            { text: 'No, it’s different', onPress: create },
            { text: 'Use that one', onPress: () => onPick(match) },
          ]);
        },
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
        onPress={() => setSelected(item.id)}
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
            {formatDistance(item.distance ?? 0)} from the pin
            {item.id.startsWith('doka:') ? ' · Added by travellers' : ''}
          </Text>
        </View>
        <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} size={16} color={colors.textMuted} />
      </Pressable>
    ));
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
      <Button title="Not this one" variant="ghost" onPress={() => setSelected(undefined)} />
    </>
  );

  const form = () => (
    <>
      <Text variant="headline">New place at the pin</Text>
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="Bamboo Café"
        autoCapitalize="words"
      />
      <ChipGroup
        options={kinds}
        selected={category ? [category] : []}
        onChange={([value]) => setCategory(value)}
      />
      <View style={styles.actions}>
        {typed === undefined ? (
          <Button title="Cancel" variant="ghost" onPress={() => setNew(false)} style={styles.grow} />
        ) : null}
        <Button
          title="Save place"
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
        <Text variant="headline">Places around the pin</Text>
        {nearby.isFetching && !nearby.isPending ? <ActivityIndicator color={colors.primary} /> : null}
      </View>
      {city ? (
        <Text variant="caption" tone="muted">
          Drag the map to look around {city}
        </Text>
      ) : null}
      <View style={styles.rows}>{list()}</View>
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
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        <PickMap
          start={start}
          spots={isNew ? [] : spots}
          selected={chosen?.id}
          onMove={setCenter}
          onSelect={setSelected}
          glyph={<Icon name={{ ios: 'mappin', android: 'location_on' }} size={20} color="#ffffff" />}
        />
        <View style={[styles.close, { top: insets.top + space.sm }]}>
          <MapButton icon={{ ios: 'xmark', android: 'close' }} label="Close map" onPress={onClose} />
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
          {isNew ? form() : chosen ? confirm(chosen) : browse()}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  close: {
    position: 'absolute',
    left: space.lg,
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
    gap: space.xs,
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
