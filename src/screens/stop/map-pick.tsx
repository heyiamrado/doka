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
  SpotMap,
  Text,
  TextField,
  radius,
  shadow,
  space,
  toast,
  useTheme,
  type LatLng,
} from '@/ui';

import { categories } from './category';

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

export function MapPick({ start, name: typed, onClose, onPick }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [center, setCenter] = useState(start);
  const [spot, setSpot] = useState<LatLng>();
  const [isNew, setNew] = useState(typed !== undefined);
  const [name, setName] = useState(typed ?? '');
  const [category, setCategory] = useState<PlaceCategory>();
  const [session] = useState(newId);
  const city = usePlaceName(center);
  const nearby = useNearbyPlaces(spot);
  const pick = usePickPlace();
  const similar = useSimilarPlaces();
  const add = useAddPlace();
  const isSaving = similar.isPending || add.isPending;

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
    if (!spot) return null;
    if (nearby.isPending) return <Skeleton height={56} />;
    if (nearby.isError) {
      return (
        <Text variant="callout" tone="muted">
          {nearby.error.message}
        </Text>
      );
    }
    if (nearby.data.length === 0) {
      return (
        <Text variant="callout" tone="muted">
          Nothing known right here yet.
        </Text>
      );
    }
    return nearby.data.slice(0, 4).map((item) => (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        onPress={() => choose(item.id)}
        style={({ pressed }) => [styles.row, { backgroundColor: colors.bg, opacity: pressed ? 0.7 : 1 }]}
      >
        <View style={styles.grow}>
          <Text variant="headline" numberOfLines={1}>
            {item.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {formatDistance(item.distance ?? 0)} away
            {item.id.startsWith('doka:') ? ' · Added by travellers' : ''}
          </Text>
        </View>
        {pick.isPending && pick.variables?.id === item.id ? (
          <ActivityIndicator color={colors.primary} />
        ) : null}
      </Pressable>
    ));
  };

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        <SpotMap
          start={start}
          onMove={(point) => {
            setCenter(point);
            setSpot(undefined);
          }}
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
          <Text variant="caption" tone="muted">
            Move the map to put the pin on {isNew && name.trim() ? name.trim() : 'the place'}
            {city ? ` · ${city}` : ''}
          </Text>
          {isNew ? (
            <>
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
              <Button
                title="Save place"
                onPress={save}
                loading={isSaving}
                disabled={name.trim().length < 2 || !category}
              />
              {typed === undefined ? (
                <Button title="Back" variant="ghost" onPress={() => setNew(false)} />
              ) : null}
            </>
          ) : (
            <>
              {list()}
              {spot ? null : <Button title="What’s here?" onPress={() => setSpot(center)} />}
              <Button title="Add a new place here" variant="ghost" onPress={() => setNew(true)} />
            </>
          )}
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
    gap: space.sm,
    marginHorizontal: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  grow: {
    flex: 1,
    gap: 2,
  },
});
