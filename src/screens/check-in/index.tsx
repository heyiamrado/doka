import { useState } from 'react';

import { useCandidates, useCheckIn, type Candidate, type Rejection } from '@/features/gamification';
import { useCheckIns } from '@/features/journey';
import { usePlaces } from '@/features/planning';
import { Card, EmptyState, Screen, Skeleton, Text, toast } from '@/ui';

import { CandidateRow } from './candidate-row';
import { rejectionText } from './reason';
import { Success } from './success';

export function useRunCheckIn(tripId: string, onDone: (id: string) => void) {
  const checkIn = useCheckIn(tripId);
  const [busy, setBusy] = useState<string>();
  const run = (candidate: Candidate) => {
    setBusy(candidate.place.id);
    checkIn.mutate(candidate, {
      onSuccess: (saved) => onDone(saved.checkIn.id),
      onError: (error) => {
        toast(rejectionText[error.message as Rejection] ?? "Couldn't check in. Please try again.", {
          isError: true,
        });
      },
      onSettled: () => setBusy(undefined),
    });
  };
  return { run, busy };
}

export function CheckInSheet({ tripId, doneId }: { tripId: string; doneId?: string }) {
  const [done, setDone] = useState(doneId);
  const { isLoading, planned, nearby, position } = useCandidates(tripId);
  const checkIns = useCheckIns(tripId);
  const places = usePlaces();
  const { run, busy } = useRunCheckIn(tripId, setDone);

  const saved = checkIns.data?.find((item) => item.id === done);
  const place = places.data?.find((item) => item.id === saved?.placeId);
  if (done && saved && place) return <Success checkIn={saved} place={place} />;

  if (isLoading) {
    return (
      <Screen>
        <Skeleton height={64} />
        <Skeleton height={64} />
        <Skeleton height={64} />
      </Screen>
    );
  }

  const section = (title: string, items: Candidate[]) =>
    items.length > 0 ? (
      <Card>
        <Text variant="headline">{title}</Text>
        {items.map((candidate) => (
          <CandidateRow
            key={candidate.place.id}
            candidate={candidate}
            isBusy={busy === candidate.place.id}
            onCheckIn={() => run(candidate)}
          />
        ))}
      </Card>
    ) : null;

  if (planned.length === 0 && nearby.length === 0) {
    return (
      <EmptyState
        title={position ? 'Nothing to check in nearby' : 'Doka needs your location'}
        message={
          position
            ? 'Walk closer to a place on your plan.'
            : 'Start your day on the Journey tab, then come back.'
        }
        pose="explore"
      />
    );
  }

  return (
    <Screen>
      {position ? null : (
        <Text variant="callout" tone="muted">
          Location unknown. Start your day on the Journey tab to check in.
        </Text>
      )}
      {section("Today's plan", planned)}
      {section('Nearby', nearby)}
    </Screen>
  );
}
