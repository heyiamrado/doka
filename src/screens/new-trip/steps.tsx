import { addDays, format } from 'date-fns';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useProfile } from '@/features/auth';
import { currencies, searchDestinations } from '@/features/planning';
import { dayCount, toIso } from '@/lib/dates';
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
        <ListRow
          title="When"
          subtitle={`${format(draft.start, 'MMM d')} – ${format(draft.end, 'MMM d, yyyy')}`}
          onPress={() => goTo(1)}
        />
        <ListRow
          title="Budget"
          subtitle={
            budget === undefined ? `No budget · ${draft.currency}` : formatMoney(budget, draft.currency)
          }
          onPress={() => goTo(2)}
        />
        <ListRow
          title="Travelers"
          subtitle={draft.guests.length === 0 ? 'Just you' : `You + ${draft.guests.join(', ')}`}
          onPress={() => goTo(3)}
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
