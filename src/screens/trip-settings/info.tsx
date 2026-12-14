import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { currencies, useUpdateTrip, type Trip } from '@/features/planning';
import { formatMoney, moneyText, parseMoney } from '@/domain/money';
import { formatRange, toDate, toIso } from '@/lib/dates';
import { Button, Card, ChipGroup, DateField, ListRow, Text, TextField, space } from '@/ui';

export function Info({ trip, canEdit }: { trip: Trip; canEdit: boolean }) {
  const update = useUpdateTrip(trip.id);
  const [name, setName] = useState(trip.name);
  const [destination, setDestination] = useState(trip.destination);
  const [start, setStart] = useState(toDate(trip.startDate));
  const [end, setEnd] = useState(toDate(trip.endDate));
  const [currency, setCurrency] = useState(trip.currency);
  const [budget, setBudget] = useState(
    trip.budget === undefined ? '' : moneyText(trip.budget, trip.currency),
  );

  if (!canEdit) {
    return (
      <Card>
        <ListRow title="Name" subtitle={trip.name} />
        <ListRow title="Destination" subtitle={trip.destination} />
        <ListRow title="Starting from" subtitle={trip.origin?.name ?? 'Not set'} />
        <ListRow title="Dates" subtitle={formatRange(trip.startDate, trip.endDate)} />
        <ListRow
          title="Budget"
          subtitle={
            trip.budget === undefined
              ? `No budget · ${trip.currency}`
              : formatMoney(trip.budget, trip.currency)
          }
        />
      </Card>
    );
  }

  const parsed = parseMoney(budget, currency);
  const changes = {
    name: name.trim(),
    destination: destination.trim(),
    startDate: toIso(start),
    endDate: toIso(end),
    currency,
    budget: budget === '' ? undefined : parsed,
  };
  const isDirty =
    changes.name !== trip.name ||
    changes.destination !== trip.destination ||
    changes.startDate !== trip.startDate ||
    changes.endDate !== trip.endDate ||
    changes.currency !== trip.currency ||
    changes.budget !== trip.budget;
  const isValid =
    changes.name !== '' && changes.destination !== '' && end >= start && (budget === '' || !!parsed);

  return (
    <Card>
      <TextField label="Name" value={name} onChangeText={setName} maxLength={60} />
      <TextField label="Destination" value={destination} onChangeText={setDestination} />
      <DateField label="Start" value={start} onChange={(date) => setStart(date)} />
      <DateField label="End" value={end} minimum={start} onChange={setEnd} />
      <View style={styles.block}>
        <Text variant="callout" tone="muted">
          Currency
        </Text>
        <ChipGroup
          options={currencies.map((code) => ({ label: code, value: code }))}
          selected={[currency]}
          onChange={([code]) => code && setCurrency(code)}
        />
      </View>
      <TextField
        label={`Budget in ${currency}`}
        keyboardType="decimal-pad"
        placeholder="No budget"
        value={budget}
        onChangeText={setBudget}
        error={budget !== '' && !parsed ? 'Use numbers only, like 1500 or 1500.50' : undefined}
      />
      <Button
        title={update.isSuccess && !isDirty ? 'Saved' : 'Save changes'}
        disabled={!isDirty || !isValid}
        loading={update.isPending}
        onPress={() => update.mutate(changes)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: space.sm,
  },
});
