import { router } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  guessCategory,
  tripGroup,
  useAddPlace,
  useAddress,
  usePastedSpot,
  useSimilarPlaces,
  useTrips,
  type Place,
  type PlaceCategory,
  type Trip,
} from '@/features/planning';
import { usePosition } from '@/features/journey';
import { formatRange } from '@/lib/dates';
import { useCountryAt, usePlaceName } from '@/lib/geocode';
import { SpotPicker } from '@/screens/new-trip/spot-picker';
import { PlaceIcon } from '@/screens/stop/place-icon';
import { AddressLines, hasAddress } from '@/screens/place/address-lines';
import { KindPicker } from '@/screens/stop/kind-picker';
import { SimilarList } from '@/screens/stop/similar-list';
import {
  brand,
  Button,
  EmptyState,
  Icon,
  ListRow,
  Loader,
  LogoMark,
  PlaceMap,
  radius,
  Screen,
  Section,
  space,
  Text,
  TextField,
  toast,
  useTheme,
} from '@/ui';
import { categories } from '@/screens/stop/category';

const steps = ['Opening the map link…', 'Finding the spot…', 'Almost there…'];

function Saved({ place, onDone }: { place: Place; onDone: () => void }) {
  const { colors } = useTheme();
  const trips = useTrips();
  const choices = (trips.data ?? [])
    .filter((trip) => tripGroup(trip) !== 'past')
    .sort((a, b) => Number(tripGroup(b) === 'active') - Number(tripGroup(a) === 'active'));
  const addTo = (trip: Trip) => {
    onDone();
    router.replace({ pathname: '/trip/[tripId]/stop/new', params: { tripId: trip.id, placeId: place.id } });
  };
  return (
    <Screen>
      <View style={[styles.done, { backgroundColor: colors.primarySoft }]}>
        <Icon
          name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
          size={28}
          color={colors.success}
        />
        <View style={styles.grow}>
          <Text variant="headline">{place.name} is on the map</Text>
          <Text variant="callout" tone="muted">
            You can find it on Explore and in stop search.
          </Text>
        </View>
      </View>
      <PlaceMap
        point={place}
        glyph={<PlaceIcon category={place.category} color="#ffffff" size={18} />}
        tint={categories[place.category].tint}
        label={`Map of ${place.name}`}
      />
      {choices.length > 0 ? (
        <Section title="Add it to a trip as a stop?">
          <View>
            {choices.map((trip) => (
              <ListRow
                key={trip.id}
                title={trip.name}
                subtitle={`${trip.destination} · ${formatRange(trip.startDate, trip.endDate)}`}
                onPress={() => addTo(trip)}
              />
            ))}
          </View>
        </Section>
      ) : null}
      <Button
        title="Show on Explore"
        variant="secondary"
        icon={{ ios: 'map', android: 'map' }}
        onPress={() => {
          onDone();
          router.replace('/explore');
        }}
      />
      <Button
        title="Done"
        variant="ghost"
        onPress={() => {
          onDone();
          router.back();
        }}
      />
    </Screen>
  );
}

export function SharePlace({ text }: { text: string }) {
  const { colors } = useTheme();
  const { resetShareIntent } = useShareIntentContext();
  const position = usePosition();
  const pasted = usePastedSpot(text, position);
  const spot = pasted.spot;
  const [name, setName] = useState<string>();
  const [town, setTown] = useState<string>();
  const [category, setCategory] = useState<PlaceCategory>();
  const [saved, setSaved] = useState<Place>();
  const [pinned, setPinned] = useState<{ lat: number; lng: number }>();
  const [isPinning, setPinning] = useState(false);
  const point = pinned ?? (spot && { lat: spot.lat, lng: spot.lng });
  const city = usePlaceName(point);
  const country = useCountryAt(point);
  const found = useAddress(
    pinned ?? (spot && spot.isExact !== false ? { lat: spot.lat, lng: spot.lng } : undefined),
  );
  const similar = useSimilarPlaces();
  const [matches, setMatches] = useState<Place[]>();
  const add = useAddPlace();

  if (saved) return <Saved place={saved} onDone={resetShareIntent} />;
  if (pasted.isOpening)
    return <Loader title="Doka is looking" steps={steps} label="Opening the map link" isLooping />;
  if (!spot) {
    return (
      <Screen>
        <EmptyState
          title="Couldn’t read that place"
          message="Google Maps may be slow to answer. Try again, or share the place once more. Shared lists and routes aren’t supported."
          pose="oops"
        >
          <Button
            title="Try again"
            icon={{ ios: 'arrow.clockwise', android: 'refresh' }}
            onPress={pasted.retry}
          />
        </EmptyState>
      </Screen>
    );
  }

  const placeName = (name ?? spot.name ?? '').trim();
  const chosen = category ?? guessCategory(placeName);
  const where = (town ?? city ?? '').trim();
  const { city: _city, country: foundCountry, ...parts } = found.data ?? {};
  const spotPoint = point ?? { lat: spot.lat, lng: spot.lng };
  const needsPin = spot.isExact === false && !pinned;
  const link = /https:\/\/\S+/.exec(text)?.[0];

  const create = () => {
    if (!chosen) return;
    add.mutate(
      {
        name: placeName,
        city: where,
        category: chosen,
        ...spotPoint,
        ...(spot.address || where ? { address: spot.address ?? where } : {}),
        ...parts,
        ...(country || foundCountry ? { country: country ?? foundCountry } : {}),
        ...(link ? { link } : {}),
      },
      {
        onSuccess: setSaved,
        onError: (error) => toast(error.message, { isError: true }),
      },
    );
  };

  const save = () =>
    matches?.length
      ? create()
      : similar.mutate(
          { name: placeName, spot: spotPoint },
          {
            onSuccess: (found) => (found.length ? setMatches(found) : create()),
            onError: create,
          },
        );

  return (
    <Screen>
      <PlaceMap
        point={spotPoint}
        glyph={
          chosen ? <PlaceIcon category={chosen} color="#ffffff" size={18} /> : <LogoMark size={24} isLight />
        }
        tint={chosen ? categories[chosen].tint : brand.blue}
        label={`Map of ${placeName || 'the shared place'}`}
      />
      {needsPin ? (
        <View style={[styles.done, { backgroundColor: colors.primarySoft }]}>
          <Icon
            name={{ ios: 'mappin.and.ellipse', android: 'add_location' }}
            size={24}
            color={colors.warning}
          />
          <Text variant="callout" style={styles.grow}>
            Google didn’t share the exact spot, so the pin is on{' '}
            {spot.address?.split(', ').at(-1) ?? 'the town'}. Put it on the place before saving.
          </Text>
        </View>
      ) : (
        <Text variant="caption" tone="muted">
          {pinned ? 'Pin set by you' : 'From Google Maps'} · {spotPoint.lat.toFixed(5)},{' '}
          {spotPoint.lng.toFixed(5)}
        </Text>
      )}
      <Button
        title={needsPin ? 'Set the exact spot' : 'Adjust the pin'}
        variant={needsPin ? 'primary' : 'ghost'}
        size={needsPin ? 'md' : 'sm'}
        icon={{ ios: 'map', android: 'map' }}
        onPress={() => setPinning(true)}
      />
      {isPinning ? (
        <SpotPicker
          start={spotPoint}
          hint={`Move the map to put the pin on ${placeName || 'the place'}`}
          action="Use this spot"
          onClose={() => setPinning(false)}
          onPick={({ lat, lng }) => {
            setPinning(false);
            setPinned({ lat, lng });
            setMatches(undefined);
          }}
        />
      ) : null}
      <TextField
        label="Name"
        value={name ?? spot.name ?? ''}
        onChangeText={(text) => {
          setName(text);
          setMatches(undefined);
        }}
        placeholder="Bamboo Café"
        autoCapitalize="words"
      />
      <TextField
        label="Area"
        value={town ?? city ?? ''}
        onChangeText={setTown}
        placeholder="Town or district"
        autoCapitalize="words"
      />
      {needsPin ? null : (
        <View style={styles.block}>
          <Text variant="caption" tone="muted">
            Address
          </Text>
          {found.isLoading ? (
            <Text variant="callout" tone="muted">
              Finding the street, district and postal code…
            </Text>
          ) : hasAddress(found.data ?? {}) ? (
            <AddressLines address={found.data ?? {}} />
          ) : (
            <Text variant="callout" tone="muted">
              No street details for this spot yet
            </Text>
          )}
        </View>
      )}
      <View style={styles.block}>
        <Text variant="caption" tone="muted">
          {chosen && !category ? 'Kind · our best guess, change it if it’s wrong' : 'Kind'}
        </Text>
        <KindPicker value={chosen} onChange={setCategory} />
      </View>
      {matches?.length ? <SimilarList places={matches} from={spotPoint} onUse={setSaved} /> : null}
      <Button
        title={matches?.length ? 'No, add mine' : 'Add to DokaTrip'}
        icon={{ ios: 'plus', android: 'add' }}
        onPress={save}
        loading={similar.isPending || add.isPending}
        disabled={placeName.length < 2 || !chosen || needsPin}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  grow: {
    flex: 1,
    gap: 2,
  },
  block: {
    gap: space.sm,
  },
});
