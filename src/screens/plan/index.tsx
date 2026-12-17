import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import ReorderableList, { reorderItems } from 'react-native-reorderable-list';

import {
  useCanEdit,
  useDays,
  usePlaces,
  useReorderStops,
  useStops,
  useTrip,
  useUpdateStop,
  type Place,
  type Stop,
} from '@/features/planning';
import { useAddPhotos, usePhotos } from '@/features/journey';
import { useExpenses } from '@/features/money';
import { useRoad } from '@/features/routing';
import { formatMoney } from '@/domain/money';
import { toIso } from '@/lib/dates';
import { Button, EmptyState, SegmentedControl, Skeleton, Text, space, toast, type MapPoint } from '@/ui';

import { DayStrip } from './day-strip';
import { RouteView } from './route-view';
import { StartRow } from './start-row';
import { StopRow } from './stop-row';

type Item = { stop: Stop; place: Place };

const views = [
  { value: 'list' as const, label: 'List' },
  { value: 'map' as const, label: 'Map' },
];

function Loading() {
  return (
    <View style={styles.loading}>
      <Skeleton height={72} />
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} height={64} />
      ))}
    </View>
  );
}

export function Plan({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const canEdit = useCanEdit(tripId);
  const reorder = useReorderStops(tripId);
  const update = useUpdateStop(tripId);
  const photos = usePhotos(tripId);
  const addPhotos = useAddPhotos(tripId);
  const expenses = useExpenses(tripId);
  const [picked, setPicked] = useState<string>();
  const [view, setView] = useState<'list' | 'map'>('list');

  const today = toIso(new Date());
  const placeById = new Map((places.data ?? []).map((place) => [place.id, place]));
  const dayId = picked ?? days.data?.find((day) => day.date === today)?.id ?? days.data?.[0]?.id ?? '';
  const dayNumber = (days.data ?? []).findIndex((item) => item.id === dayId) + 1;
  const items: Item[] = (stops.data ?? []).flatMap((stop) => {
    const place = placeById.get(stop.placeId);
    return stop.dayId === dayId && place ? [{ stop, place }] : [];
  });
  const origin = dayNumber === 1 ? trip.data?.origin : undefined;
  const points: MapPoint[] = [
    ...(origin
      ? [{ id: 'origin', lat: origin.lat, lng: origin.lng, label: `Start · ${origin.name}`, mark: '⌂' }]
      : []),
    ...items.map(({ stop, place }) => ({
      id: stop.id,
      lat: place.lat,
      lng: place.lng,
      label: place.name,
      visit: stop.visit,
    })),
  ];
  const legs = useRoad(points)?.legs ?? [];
  const offset = origin ? 1 : 0;

  if (days.isError || stops.isError) {
    return (
      <EmptyState title="Couldn't load the plan" message="Check your connection and try again." pose="oops">
        <Button
          title="Try again"
          onPress={() => {
            days.refetch();
            stops.refetch();
          }}
        />
      </EmptyState>
    );
  }
  if (!trip.data || !days.data || !stops.data || !places.data) return <Loading />;

  const currency = trip.data.currency;
  const counts = new Map<string, number>();
  for (const stop of stops.data) counts.set(stop.dayId, (counts.get(stop.dayId) ?? 0) + 1);
  const day = days.data.find((item) => item.id === dayId);
  const spent = new Map<string, number>();
  for (const expense of expenses.data ?? []) {
    if (expense.stopId) spent.set(expense.stopId, (spent.get(expense.stopId) ?? 0) + expense.baseAmount);
  }
  const nextId = items.find((item) => !item.stop.visit)?.stop.id;
  const total = items.reduce((sum, item) => sum + item.stop.expectedCost, 0);
  const addStop = () => router.push({ pathname: '/trip/[tripId]/stop/new', params: { tripId, dayId } });
  const openPhoto = (id: string) =>
    router.push({ pathname: '/trip/[tripId]/photo/[photoId]', params: { tripId, photoId: id } });
  const openStop = (id: string) =>
    router.push({ pathname: '/trip/[tripId]/stop/[stopId]', params: { tripId, stopId: id } });
  const navigate = (id: string) =>
    router.push({ pathname: '/trip/[tripId]/navigate/[stopId]', params: { tripId, stopId: id } });
  const describe = (id: string) => {
    const index = items.findIndex((item) => item.stop.id === id);
    const time = items[index]?.stop.time;
    return [`Stop ${index + 1}`, time].filter(Boolean).join(' · ');
  };

  const body = () => {
    if (items.length === 0) {
      return (
        <EmptyState
          title={`Day ${dayNumber} is wide open`}
          message={
            canEdit ? 'Add a place and Doka will draw the route.' : 'Nothing planned for this day yet.'
          }
          pose="explore"
        >
          {canEdit ? <Button title="Add stop" onPress={addStop} /> : null}
        </EmptyState>
      );
    }
    if (view === 'map') {
      return <RouteView points={points} describe={describe} onOpen={openStop} onNavigate={navigate} />;
    }
    return (
      <ReorderableList
        data={items}
        keyExtractor={(item) => item.stop.id}
        dragEnabled={canEdit}
        onReorder={({ from, to }) =>
          reorder.mutate({ dayId, ids: reorderItems(items, from, to).map((item) => item.stop.id) })
        }
        contentContainerStyle={styles.list}
        ListHeaderComponent={origin ? <StartRow origin={origin} leg={legs[0]} /> : undefined}
        ListHeaderComponentStyle={styles.start}
        renderItem={({ item, index }) => (
          <StopRow
            stop={item.stop}
            place={item.place}
            number={index + 1}
            leg={legs[index + offset]}
            isLast={index === items.length - 1}
            isNext={!!day && day.date <= today && item.stop.id === nextId}
            currency={currency}
            canEdit={canEdit}
            actual={spent.get(item.stop.id) ?? 0}
            onPress={() => openStop(item.stop.id)}
            onNavigate={() => navigate(item.stop.id)}
            onVisit={(visit) =>
              update.mutate(
                { id: item.stop.id, changes: { visit } },
                {
                  onSuccess: () =>
                    toast(
                      visit === 'arrived'
                        ? `You made it to ${item.place.name}`
                        : `${item.place.name} skipped`,
                      {
                        pose: visit === 'arrived' ? 'cheer' : undefined,
                        action: {
                          label: 'Undo',
                          onPress: () => update.mutate({ id: item.stop.id, changes: { visit: undefined } }),
                        },
                      },
                    ),
                },
              )
            }
            photos={(photos.data ?? []).filter((photo) => photo.stopId === item.stop.id)}
            onAddPhotos={(picked) =>
              addPhotos.mutate(
                picked.map((photo) => ({
                  ...photo,
                  stopId: item.stop.id,
                  lat: item.place.lat,
                  lng: item.place.lng,
                  takenAt: new Date().toISOString(),
                })),
                {
                  onSuccess: (added) =>
                    toast(added.length === 1 ? 'Moment shared' : `${added.length} moments shared`),
                },
              )
            }
            onOpenPhoto={openPhoto}
          />
        )}
        ListFooterComponent={
          canEdit ? (
            <View style={styles.footer}>
              <Button title="Add stop" variant="secondary" onPress={addStop} />
            </View>
          ) : undefined
        }
      />
    );
  };

  return (
    <View style={styles.screen}>
      <DayStrip
        days={days.data}
        value={dayId}
        caption={(item) => {
          const count = counts.get(item.id) ?? 0;
          return count === 0 ? 'Free' : `${count} ${count === 1 ? 'stop' : 'stops'}`;
        }}
        onChange={setPicked}
      />
      <View style={styles.summary}>
        <View style={styles.text}>
          <Text variant="callout" tone="muted">
            {items.length === 0
              ? 'No stops yet'
              : `${items.length} ${items.length === 1 ? 'stop' : 'stops'} · ${formatMoney(total, currency)} planned`}
          </Text>
        </View>
        {items.length > 0 ? (
          <View style={styles.switch}>
            <SegmentedControl options={views} value={view} onChange={setView} />
          </View>
        ) : null}
      </View>
      {body()}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: space.md,
  },
  loading: {
    padding: space.lg,
    gap: space.md,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  text: {
    flex: 1,
  },
  switch: {
    width: 140,
  },
  list: {
    paddingBottom: space.xxxl,
  },
  start: {
    paddingHorizontal: space.lg,
  },
  footer: {
    paddingHorizontal: space.lg,
    gap: space.md,
  },
});
