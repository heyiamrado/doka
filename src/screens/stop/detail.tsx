import { router } from 'expo-router';

import {
  useCanEdit,
  useDays,
  usePlaces,
  useRemoveStop,
  useRestoreStop,
  useStop,
  useTrip,
  useUpdateStop,
} from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { dayTitle } from '@/lib/dates';
import { Button, EmptyState, ListRow, Screen, Skeleton, toast, type IconName } from '@/ui';

import { StopForm } from './form';
import { PlaceHeader } from './place-header';
import { Section } from './section';
import { VisitCard } from './visit-card';

const navigateIcon: IconName = { ios: 'arrow.triangle.turn.up.right.diamond.fill', android: 'directions' };

export function StopDetail({ tripId, stopId }: { tripId: string; stopId: string }) {
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stop = useStop(tripId, stopId);
  const places = usePlaces();
  const canEdit = useCanEdit(tripId);
  const update = useUpdateStop(tripId);
  const remove = useRemoveStop(tripId);
  const restore = useRestoreStop(tripId);

  if (stop.isSuccess && !stop.data) {
    return (
      <EmptyState title="This stop is gone" message="Someone may have removed it from the plan." pose="oops">
        <Button title="Close" onPress={() => router.back()} />
      </EmptyState>
    );
  }

  const place = places.data?.find((item) => item.id === stop.data?.placeId);
  if (!trip.data || !days.data || !stop.data || !place) {
    return (
      <Screen>
        <Skeleton height={84} />
        <Skeleton height={240} />
      </Screen>
    );
  }

  const current = stop.data;
  const currency = trip.data.currency;
  const dayNumber = new Map(days.data.map((day, index) => [day.id, index + 1]));
  const day = days.data.find((item) => item.id === current.dayId);

  const removeStop = () =>
    remove.mutate(current.id, {
      onSuccess: (removed) => {
        router.back();
        toast(`${place.name} removed`, {
          action: { label: 'Undo', onPress: () => restore.mutate(removed) },
        });
      },
      onError: () => toast("Couldn't remove the stop. Please try again.", { isError: true }),
    });

  const navigate = () =>
    router.push({
      pathname: '/trip/[tripId]/navigate/[stopId]',
      params: { tripId, stopId: current.id },
    });

  if (!canEdit) {
    return (
      <Screen>
        <PlaceHeader place={place} />
        <Button title="Navigate" icon={navigateIcon} onPress={navigate} />
        <Section title="Status">
          <VisitCard stop={current} place={place} canEdit={false} />
        </Section>
        <Section title="Details">
          <ListRow title="Day" subtitle={day ? `Day ${dayNumber.get(day.id)} · ${dayTitle(day.date)}` : ''} />
          <ListRow title="Time" subtitle={current.time ?? 'Any time'} />
          <ListRow
            title="Expected cost"
            subtitle={current.expectedCost ? formatMoney(current.expectedCost, currency) : 'Free'}
          />
          {current.notes ? <ListRow title="Notes" subtitle={current.notes} /> : null}
        </Section>
      </Screen>
    );
  }

  return (
    <Screen>
      <PlaceHeader place={place} />
      <Button title="Navigate" icon={navigateIcon} onPress={navigate} />
      <Section title="Status">
        <VisitCard
          stop={current}
          place={place}
          canEdit
          onVisit={(visit) =>
            update.mutate(
              { id: current.id, changes: { visit } },
              { onError: () => toast("Couldn't save the visit. Please try again.", { isError: true }) },
            )
          }
        />
      </Section>
      <Section title="Details">
        <StopForm
          days={days.data}
          currency={currency}
          initial={current}
          submitLabel="Save changes"
          isEdit
          loading={update.isPending}
          onSubmit={(changes) =>
            update.mutate(
              { id: current.id, changes },
              {
                onSuccess: (saved) => {
                  router.back();
                  toast(
                    saved.dayId === current.dayId
                      ? 'Stop saved'
                      : `Moved to day ${dayNumber.get(saved.dayId)}`,
                  );
                },
                onError: () => toast("Couldn't save the stop. Please try again.", { isError: true }),
              },
            )
          }
        />
      </Section>
      <Button title="Remove stop" variant="danger" loading={remove.isPending} onPress={removeStop} />
    </Screen>
  );
}
