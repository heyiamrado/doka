import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Day, StopInput } from '@/features/planning';
import { moneyText, parseMoney } from '@/domain/money';
import { dayLabel, fromTime, toTime } from '@/lib/dates';
import { Button, ChipGroup, DateField, Text, TextField, space } from '@/ui';

export type StopValues = Omit<StopInput, 'placeId'>;

type Props = {
  days: Day[];
  currency: string;
  initial: StopValues;
  submitLabel: string;
  loading?: boolean;
  isEdit?: boolean;
  onSubmit: (values: StopValues) => void;
};

export function StopForm({ days, currency, initial, submitLabel, loading, isEdit, onSubmit }: Props) {
  const [dayId, setDayId] = useState(initial.dayId);
  const [time, setTime] = useState(fromTime(initial.time ?? '09:00'));
  const [notes, setNotes] = useState(initial.notes ?? '');
  const [cost, setCost] = useState(initial.expectedCost ? moneyText(initial.expectedCost, currency) : '');
  const parsed = cost === '' ? 0 : parseMoney(cost, currency);
  const isChanged =
    dayId !== initial.dayId ||
    toTime(time) !== (initial.time ?? '09:00') ||
    (notes.trim() || undefined) !== initial.notes ||
    parsed !== initial.expectedCost;

  return (
    <View style={styles.form}>
      <View style={styles.block}>
        <Text variant="callout" tone="muted">
          Day
        </Text>
        <ChipGroup
          options={days.map((day) => ({ value: day.id, label: dayLabel(day.date) }))}
          selected={[dayId]}
          onChange={([id]) => id && setDayId(id)}
        />
      </View>
      <DateField label="Time" mode="time" value={time} onChange={setTime} />
      <TextField
        label={`Expected cost in ${currency}`}
        keyboardType="decimal-pad"
        placeholder="Free"
        value={cost}
        onChangeText={setCost}
        error={parsed === undefined ? 'Use numbers only, like 1200 or 12.50' : undefined}
      />
      <TextField
        label="Notes"
        placeholder="Tickets, opening hours, who's going…"
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={280}
      />
      <Button
        title={submitLabel}
        loading={loading}
        disabled={parsed === undefined || (isEdit && !isChanged)}
        onPress={() =>
          parsed !== undefined &&
          onSubmit({ dayId, time: toTime(time), notes: notes.trim() || undefined, expectedCost: parsed })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: space.lg,
  },
  block: {
    gap: space.sm,
  },
});
