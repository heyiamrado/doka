import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { readReceipt, type ReceiptGuess } from '@/features/money';
import { tripGroup, useTrips, type Trip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { readText } from '@/lib/read-text';
import { Card, EmptyState, ListRow, Loader, Screen, Text, radius, space } from '@/ui';

const steps = ['Reading the receipt…', 'Finding the amount…', 'Almost there…'];

const open = (trip: Trip, receipt: string, guess: ReceiptGuess) =>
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
  const active = (trips.data ?? []).filter((trip) => tripGroup(trip) !== 'past');
  const only = active.filter((trip) => tripGroup(trip) === 'active');
  const single = only.length === 1 ? only[0] : undefined;

  useEffect(() => {
    if (!uri || !guess.data || !single) return;
    resetShareIntent();
    open(single, uri, guess.data);
  }, [uri, guess.data, single, resetShareIntent]);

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
  if (!uri || !guess.data || !trips.data || single) {
    return <Loader title="Doka is reading" steps={steps} label="Reading the receipt" isLooping />;
  }
  if (active.length === 0) {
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
    open(trip, uri, guess.data);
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
      <Text variant="headline">Add it to which trip?</Text>
      <Card>
        {active.map((trip) => (
          <ListRow key={trip.id} title={trip.name} subtitle={trip.destination} onPress={() => pick(trip)} />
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
