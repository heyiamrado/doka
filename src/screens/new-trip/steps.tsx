import { addDays, format } from 'date-fns';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { useProfile } from '@/features/auth';
import { usePosition } from '@/features/journey';
import {
  currencies,
  nearestCity,
  searchDestinations,
  useCities,
  useDestinationSearch,
  useProvinces,
  type Destination,
  type DestinationKind,
  type Origin,
} from '@/features/planning';
import { dayCount, toIso } from '@/lib/dates';
import { SpotPicker } from './spot-picker';
import { usePlaceName } from '@/lib/geocode';
import { askLocation } from '@/lib/gps';
import { useLocationAccess } from '@/lib/location-access';
import { formatMoney, parseMoney } from '@/domain/money';
import {
  Avatar,
  Button,
  Card,
  Chip,
  ChipGroup,
  DateField,
  Icon,
  ListRow,
  Text,
  TextField,
  radius,
  space,
  useTheme,
} from '@/ui';

import { DestinationList } from './destination-row';

export type Draft = {
  destination: string;
  currency: string;
  start: Date;
  end: Date;
  budget: string;
  guests: string[];
  name: string;
  from: string;
  origin?: Origin;
  isHere: boolean;
  place?: Destination;
};

type StepProps = {
  draft: Draft;
  change: (changes: Partial<Draft>) => void;
};

const ticketLine: Record<DestinationKind, (place: Destination) => string> = {
  country: () => 'Whole country',
  province: (place) => `Province in ${place.country}`,
  city: (place) => `City in ${place.region ? `${place.region}, ` : ''}${place.country}`,
};

function Ticket({ place, onClear }: { place: Destination; onClear: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.ticket, { backgroundColor: colors.primary }]}>
      <View style={[styles.stamp, { backgroundColor: colors.surface }]}>
        <Text style={styles.big}>{place.flag}</Text>
      </View>
      <View style={styles.grow}>
        <Text variant="caption" tone="onPrimary" style={styles.faint}>
          YOU’RE GOING TO
        </Text>
        <Text variant="title" tone="onPrimary" numberOfLines={2}>
          {place.name}
        </Text>
        <Text variant="caption" tone="onPrimary" style={styles.faint} numberOfLines={1}>
          {ticketLine[place.kind](place)} · pays in {place.currency}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Change destination"
        hitSlop={8}
        onPress={onClear}
      >
        <Icon name={{ ios: 'xmark.circle.fill', android: 'cancel' }} size={24} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

function Narrow({ place, onPick }: { place: Destination; onPick: (item: Destination) => void }) {
  const [isAll, setAll] = useState(false);
  const provinces = useProvinces(place.kind === 'country' ? place.code : undefined);
  const cities = useCities(place.kind === 'country' ? undefined : (place.provinceId ?? place.id));
  const list = (place.kind === 'country' ? provinces.data : cities.data) ?? [];
  const items = list.filter((item) => item.id !== place.id);
  if (items.length === 0) return null;
  const shown = isAll ? items : items.slice(0, 12);
  const title =
    place.kind === 'country'
      ? `Narrow it down · ${items.length} provinces`
      : place.kind === 'province'
        ? `Towns in ${place.name}`
        : `Also in ${place.region ?? place.country}`;
  return (
    <View style={styles.block}>
      <Text variant="caption" tone="muted">
        {title}
      </Text>
      <View style={styles.chips}>
        {shown.map((item) => (
          <Chip key={item.id} label={item.name} onPress={() => onPick(item)} />
        ))}
        {items.length > shown.length ? (
          <Chip label={`+${items.length - shown.length} more`} onPress={() => setAll(true)} />
        ) : null}
      </View>
    </View>
  );
}

function Popular({ onPick }: { onPick: (item: Destination) => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.block}>
      <Text variant="caption" tone="muted">
        Popular right now
      </Text>
      <View style={styles.grid}>
        {searchDestinations('').map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => onPick(item)}
            style={({ pressed }) => [
              styles.tile,
              { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={styles.mid}>{item.flag}</Text>
            <View style={styles.grow}>
              <Text variant="headline" numberOfLines={1}>
                {item.name}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {item.country}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function Where({ draft, change }: StepProps) {
  const typed = draft.place ? '' : draft.destination;
  const found = useDestinationSearch(typed);
  const pick = (place: Destination) =>
    change({
      destination: place.label,
      place,
      ...(currencies.includes(place.currency) ? { currency: place.currency } : {}),
    });
  return (
    <>
      {draft.place ? (
        <Ticket place={draft.place} onClear={() => change({ destination: '', place: undefined })} />
      ) : (
        <TextField
          label="Where to?"
          icon={{ ios: 'magnifyingglass', android: 'search' }}
          clearable
          placeholder="Country, province or city"
          value={draft.destination}
          onChangeText={(destination) => change({ destination, place: undefined })}
          autoFocus
          autoCorrect={false}
          returnKeyType="next"
        />
      )}
      {draft.place ? (
        <Narrow place={draft.place} onPick={pick} />
      ) : typed.trim() ? (
        <DestinationList
          items={found.data ?? []}
          isLoading={found.isFetching}
          isError={found.isError}
          onPick={pick}
        />
      ) : (
        <Popular onPick={pick} />
      )}
    </>
  );
}

export function useHere(): Origin | undefined {
  const position = usePosition();
  const name = usePlaceName(position);
  return position
    ? { name: name || nearestCity(position).name, lat: position.lat, lng: position.lng }
    : undefined;
}

export const startOf = (draft: Draft, here?: Origin) => (draft.isHere ? here : draft.origin);

function HereChip({ here, isSelected, onPick }: { here?: Origin; isSelected: boolean; onPick: () => void }) {
  const access = useLocationAccess((state) => state.access);
  if (here) return <Chip label={`📍 ${here.name}`} selected={isSelected} onPress={onPick} />;
  if (access === 'denied') return <Chip label="📍 Turn on location" onPress={() => Linking.openSettings()} />;
  if (access === 'granted') return <Chip label="📍 Finding you…" selected={isSelected} onPress={onPick} />;
  return (
    <Chip
      label="📍 Use my current location"
      onPress={async () => {
        if ((await askLocation()) === 'granted') onPick();
      }}
    />
  );
}

export function From({ draft, change }: StepProps) {
  const here = useHere();
  const [isPicking, setPicking] = useState(false);
  const start =
    startOf(draft, here) ??
    searchDestinations(draft.destination)[0] ??
    nearestCity({ lat: 11.5564, lng: 104.9282 });
  const value = draft.isHere ? (here?.name ?? '') : draft.from;
  const typed = draft.isHere || draft.origin ? '' : draft.from;
  const found = useDestinationSearch(typed);
  return (
    <View style={styles.block}>
      <TextField
        label="Starting from"
        icon={{ ios: 'house', android: 'home' }}
        placeholder="Where does the trip start?"
        value={value}
        onChangeText={(from) => change({ from, origin: undefined, isHere: false })}
        returnKeyType="next"
      />
      <View style={styles.chips}>
        <HereChip here={here} isSelected={draft.isHere} onPick={() => change({ isHere: true })} />
        <Chip label="🗺️ Pick on the map" onPress={() => setPicking(true)} />
        {typed.trim()
          ? null
          : searchDestinations('')
              .slice(0, 5)
              .map((item) => (
                <Chip
                  key={item.id}
                  label={`${item.flag} ${item.name}`}
                  selected={!draft.isHere && draft.origin?.name === item.label}
                  onPress={() =>
                    change({
                      from: item.label,
                      origin: { name: item.label, lat: item.lat, lng: item.lng },
                      isHere: false,
                    })
                  }
                />
              ))}
      </View>
      {typed.trim() ? (
        <DestinationList
          items={found.data ?? []}
          isLoading={found.isFetching}
          isError={found.isError}
          onPick={(item) =>
            change({
              from: item.label,
              origin: { name: item.label, lat: item.lat, lng: item.lng },
              isHere: false,
            })
          }
        />
      ) : null}
      {isPicking ? (
        <SpotPicker
          start={start}
          onClose={() => setPicking(false)}
          onPick={(origin) => {
            setPicking(false);
            change({ from: origin.name, origin, isHere: false });
          }}
        />
      ) : null}
    </View>
  );
}

export function When({ draft, change }: StepProps) {
  const days = dayCount(toIso(draft.start), toIso(draft.end));
  return (
    <>
      <DateField
        label="Start"
        value={draft.start}
        minimum={new Date()}
        onChange={(start) => change({ start, end: start > draft.end ? addDays(start, days - 1) : draft.end })}
      />
      <DateField label="End" value={draft.end} minimum={draft.start} onChange={(end) => change({ end })} />
      <Card>
        <Text variant="headline">
          {days} {days === 1 ? 'day' : 'days'}
        </Text>
        <Text variant="callout" tone="muted">
          {format(draft.start, 'EEEE, MMM d')} to {format(draft.end, 'EEEE, MMM d')}
          {days > 90 ? ' · trips can be up to 90 days' : ''}
        </Text>
      </Card>
    </>
  );
}

export function Money({ draft, change }: StepProps) {
  const isInvalid = draft.budget !== '' && parseMoney(draft.budget, draft.currency) === undefined;
  return (
    <>
      <View style={styles.block}>
        <Text variant="callout" tone="muted">
          Trip currency
        </Text>
        <ChipGroup
          options={currencies.map((code) => ({ label: code, value: code }))}
          selected={[draft.currency]}
          onChange={([currency]) => currency && change({ currency })}
        />
      </View>
      <TextField
        label={`Budget in ${draft.currency} (optional)`}
        icon={{ ios: 'banknote', android: 'payments' }}
        placeholder="e.g. 1500"
        keyboardType="decimal-pad"
        value={draft.budget}
        onChangeText={(budget) => change({ budget })}
        error={isInvalid ? 'Use numbers only, like 1500 or 1500.50' : undefined}
        hint="You can split it into categories later."
      />
    </>
  );
}

export function Who({ draft, change }: StepProps) {
  const me = useProfile().data;
  const [name, setName] = useState('');
  const add = () => {
    const guest = name.trim();
    if (!guest || draft.guests.includes(guest)) return;
    change({ guests: [...draft.guests, guest] });
    setName('');
  };
  return (
    <>
      <View style={styles.row}>
        <View style={styles.grow}>
          <TextField
            label="Add a friend by name"
            icon={{ ios: 'person.badge.plus', android: 'person_add' }}
            placeholder="e.g. Dara"
            value={name}
            onChangeText={setName}
            onSubmitEditing={add}
            returnKeyType="done"
          />
        </View>
        <Button title="Add" variant="secondary" onPress={add} style={styles.add} />
      </View>
      <Card>
        {me ? (
          <ListRow title={me.name} subtitle="You · owner" leading={<Avatar name={me.name} size={36} />} />
        ) : null}
        {draft.guests.map((guest) => (
          <ListRow
            key={guest}
            title={guest}
            subtitle="Guest · tap to remove"
            leading={<Avatar name={guest} size={36} />}
            onPress={() => change({ guests: draft.guests.filter((item) => item !== guest) })}
          />
        ))}
      </Card>
      <Text variant="caption" tone="muted">
        Guests can share expenses right away. You’ll get an invite code to send them after creating the trip.
      </Text>
    </>
  );
}

export function Review({ draft, change, goTo }: StepProps & { goTo: (step: number) => void }) {
  const start = startOf(draft, useHere());
  const budget = parseMoney(draft.budget, draft.currency);
  return (
    <>
      <TextField
        label="Trip name"
        icon={{ ios: 'suitcase', android: 'luggage' }}
        value={draft.name}
        onChangeText={(name) => change({ name })}
        maxLength={60}
      />
      <Card>
        <ListRow title="Where" subtitle={draft.destination} onPress={() => goTo(0)} />
        <ListRow title="Starting from" subtitle={start?.name ?? 'Not set'} onPress={() => goTo(1)} />
        <ListRow
          title="When"
          subtitle={`${format(draft.start, 'MMM d')} – ${format(draft.end, 'MMM d, yyyy')}`}
          onPress={() => goTo(2)}
        />
        <ListRow
          title="Budget"
          subtitle={
            budget === undefined ? `No budget · ${draft.currency}` : formatMoney(budget, draft.currency)
          }
          onPress={() => goTo(3)}
        />
        <ListRow
          title="Travelers"
          subtitle={draft.guests.length === 0 ? 'Just you' : `You + ${draft.guests.join(', ')}`}
          onPress={() => goTo(4)}
        />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  block: {
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
  add: {
    minHeight: 54,
  },
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
  },
  stamp: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-6deg' }],
  },
  big: {
    fontSize: 32,
    lineHeight: 40,
  },
  mid: {
    fontSize: 24,
    lineHeight: 30,
  },
  faint: {
    opacity: 0.85,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  tile: {
    flexBasis: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
});
