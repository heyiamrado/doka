import { addDays, format } from 'date-fns';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { useProfile } from '@/features/auth';
import { usePosition } from '@/features/journey';
import { currencies, nearestCity, searchDestinations, type Origin } from '@/features/planning';
import { dayCount, toIso } from '@/lib/dates';
import { SpotPicker } from './spot-picker';
import { usePlaceName } from '@/lib/geocode';
import { askLocation } from '@/lib/gps';
import { useLocationAccess } from '@/lib/location-access';
import { formatMoney, parseMoney } from '@/domain/money';
import { Avatar, Button, Card, Chip, ChipGroup, DateField, ListRow, Text, TextField, space } from '@/ui';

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
};

type StepProps = {
  draft: Draft;
  change: (changes: Partial<Draft>) => void;
};

export function Where({ draft, change }: StepProps) {
  const matches = searchDestinations(draft.destination);
  return (
    <>
      <TextField
        label="Destination"
        icon={{ ios: 'mappin.and.ellipse', android: 'location_on' }}
        placeholder="City or country"
        value={draft.destination}
        onChangeText={(destination) => change({ destination })}
        autoFocus
        returnKeyType="next"
      />
      <View style={styles.chips}>
        {matches.map((item) => {
          const label = `${item.city}, ${item.country}`;
          return (
            <Chip
              key={label}
              label={label}
              selected={draft.destination === label}
              onPress={() => change({ destination: label, currency: item.currency })}
            />
          );
        })}
      </View>
    </>
  );
}

export function useHere(): Origin | undefined {
  const position = usePosition();
  const name = usePlaceName(position);
  return position
    ? { name: name || nearestCity(position).city, lat: position.lat, lng: position.lng }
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
        {searchDestinations(draft.isHere ? '' : draft.from).map((item) => (
          <Chip
            key={item.city}
            label={item.city}
            selected={!draft.isHere && draft.origin?.name === item.city}
            onPress={() =>
              change({
                from: item.city,
                origin: { name: item.city, lat: item.lat, lng: item.lng },
                isHere: false,
              })
            }
          />
        ))}
      </View>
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
});
