import { router } from 'expo-router';
import { useState } from 'react';

import {
  useAddStop,
  useDays,
  usePlaces,
  useSearchArea,
  useStops,
  useTrip,
  type Place,
} from '@/features/planning';
import { nextTime } from '@/lib/dates';
import { Button, PlaceMap, Screen, Skeleton, toast } from '@/ui';

import { MapPick } from './map-pick';

import { StopForm } from './form';
import { PlaceHeader } from './place-header';
import { PlaceIcon } from './place-icon';
import { PlacePicker } from './place-picker';
import { categories } from './category';

export function NewStop({ tripId, dayId, placeId }: { tripId: string; dayId?: string; placeId?: string }) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const add = useAddStop(tripId);
  const area = useSearchArea(tripId);
  const [chosen, setPlace] = useState<Place>();
  const place = chosen ?? places.data?.find((item) => item.id === placeId);
  const [isAdjusting, setAdjusting] = useState(false);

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

  if (!place) {
    return <PlacePicker places={places.data} planned={planned} area={area} onPick={setPlace} />;
  }

  return (
    <Screen>
      <PlaceHeader
        place={place}
        action={
          <Button
            title="Change"
            variant="ghost"
            size="sm"
            onPress={() => {
              setPlace(undefined);
              router.setParams({ placeId: undefined });
            }}
          />
        }
      />
      <PlaceMap
        point={place}
        glyph={<PlaceIcon category={place.category} color="#ffffff" size={18} />}
        tint={categories[place.category].tint}
        label={`Map of ${place.name}, ${place.city}`}
      />
      <Button
        title="Wrong spot? Adjust on map"
        variant="ghost"
        size="sm"
        icon={{ ios: 'map', android: 'map' }}
        onPress={() => setAdjusting(true)}
      />
      {isAdjusting ? (
        <MapPick
          start={place}
          area={area}
          onClose={() => setAdjusting(false)}
          onPick={(picked) => {
            setAdjusting(false);
            setPlace(picked);
          }}
        />
      ) : null}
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
