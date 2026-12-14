import { router } from 'expo-router';
import { useState } from 'react';

import { useAddStop, useDays, usePlaces, useStops, useTrip, type Place } from '@/features/planning';
import { nextTime } from '@/lib/dates';
import { Button, Screen, Skeleton, toast } from '@/ui';

import { StopForm } from './form';
import { PlaceHeader } from './place-header';
import { PlacePicker } from './place-picker';

export function NewStop({ tripId, dayId }: { tripId: string; dayId?: string }) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const add = useAddStop(tripId);
  const [place, setPlace] = useState<Place>();

  if (!trip.data || !days.data || !stops.data || !places.data) {
    return (
      <Screen>
        <Skeleton height={56} />
        <Skeleton height={240} />
      </Screen>
    );
  }

  const dayNumber = new Map(days.data.map((day, index) => [day.id, index + 1]));
  const planned = new Map(stops.data.map((stop) => [stop.placeId, dayNumber.get(stop.dayId) ?? 0]));
  const startDay = dayId ?? days.data[0]?.id ?? '';
  const lastTime = stops.data.filter((stop) => stop.dayId === startDay).at(-1)?.time;
  const city = trip.data.destination.split(',')[0]?.trim() ?? trip.data.destination;

  if (!place) {
    return <PlacePicker city={city} places={places.data} planned={planned} onPick={setPlace} />;
  }

  return (
    <Screen>
      <PlaceHeader
        place={place}
        action={<Button title="Change" variant="ghost" size="sm" onPress={() => setPlace(undefined)} />}
      />
      <StopForm
        days={days.data}
        currency={trip.data.currency}
        initial={{ dayId: startDay, time: nextTime(lastTime), expectedCost: 0 }}
        submitLabel="Add to plan"
        loading={add.isPending}
        onSubmit={(values) =>
          add.mutate(
            { ...values, placeId: place.id },
            {
              onSuccess: (stop) => {
                router.back();
                toast(`${place.name} added to day ${dayNumber.get(stop.dayId) ?? ''}`);
              },
              onError: () => toast("Couldn't add the stop. Please try again.", { isError: true }),
            },
          )
        }
      />
    </Screen>
  );
}
