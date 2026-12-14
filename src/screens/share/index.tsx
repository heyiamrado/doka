import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { StyleSheet, View } from 'react-native';

import { readReceipt, type ReceiptGuess } from '@/features/money';
import { tripGroup, useTrips, type Trip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { formatRange } from '@/lib/dates';
import { readText } from '@/lib/read-text';
import { Card, EmptyState, ListRow, Loader, Pill, Screen, Text, radius, space } from '@/ui';

const steps = ['Reading the receipt…', 'Finding the amount…', 'Almost there…'];

const openExpense = (trip: Trip, receipt: string, guess: ReceiptGuess) =>
  router.replace({
    pathname: '/trip/[tripId]/expense/new',
    params: {
      tripId: trip.id,
      receipt,
      ...(guess.amount ? { amount: String(guess.amount), currency: guess.currency } : {}),
      ...(guess.title ? { title: guess.title } : {}),
    },
  });

export function ShareReceipt() {
  const { shareIntent, isReady, resetShareIntent } = useShareIntentContext();
  const file = shareIntent.files?.find((item) => item.mimeType.startsWith('image/'));
  const uri = file?.path;
  const trips = useTrips();
  const guess = useQuery({
    queryKey: ['receipt-text', uri],
    queryFn: async () => readReceipt(await readText(uri ?? '')),
    enabled: !!uri,
    staleTime: Infinity,
  });
  const choices = (trips.data ?? [])
    .filter((trip) => tripGroup(trip) !== 'past')
    .sort((a, b) => Number(tripGroup(b) === 'active') - Number(tripGroup(a) === 'active'));

  if (isReady && !uri) {
    return (
      <Screen>
        <EmptyState
          title="Nothing to add"
          message="Share a payment screenshot from your bank app."
          pose="oops"
        />
      </Screen>
    );
  }
  if (!uri || !guess.data || !trips.data) {
    return <Loader title="Doka is reading" steps={steps} label="Reading the receipt" isLooping />;
  }
  if (choices.length === 0) {
    return (
      <Screen>
        <EmptyState
          title="No trip to add it to"
          message="Start a trip first, then share the receipt again."
          pose="explore"
        />
      </Screen>
    );
  }

  const pick = (trip: Trip) => {
    resetShareIntent();
    openExpense(trip, uri, guess.data);
  };

  return (
    <Screen>
      <View style={styles.head}>
        <Image source={uri} style={styles.thumb} contentFit="cover" accessibilityLabel="Shared receipt" />
        <View style={styles.text}>
          <Text variant="headline">
            {guess.data.amount && guess.data.currency
              ? formatMoney(guess.data.amount, guess.data.currency)
              : 'Amount not found'}
          </Text>
          <Text variant="callout" tone="muted" numberOfLines={2}>
            {guess.data.title ?? 'You can type it in the next step'}
          </Text>
        </View>
      </View>
      <View style={styles.text}>
        <Text variant="headline">Add it to which trip?</Text>
        <Text variant="callout" tone="muted">
          Paid before you set off, like gas or a repair? Pick the upcoming trip.
        </Text>
      </View>
      <Card>
        {choices.map((trip) => (
          <ListRow
            key={trip.id}
            title={trip.name}
            subtitle={`${trip.destination}\n${formatRange(trip.startDate, trip.endDate)}`}
            trailing={
              tripGroup(trip) === 'active' ? <Pill label="Now" tone="primary" /> : <Pill label="Upcoming" />
            }
            onPress={() => pick(trip)}
          />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  thumb: {
    width: 72,
    height: 96,
    borderRadius: radius.md,
  },
  text: {
    flex: 1,
    gap: space.xs,
  },
});
