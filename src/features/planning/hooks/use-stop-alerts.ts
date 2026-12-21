import { useQueries } from '@tanstack/react-query';
import * as Location from 'expo-location';
import Storage from 'expo-sqlite/kv-store';
import * as TaskManager from 'expo-task-manager';
import { useEffect } from 'react';

import { useAlertSettings } from '@/lib/alert-settings';
import { toIso } from '@/lib/dates';
import { notify } from '@/lib/notifications';
import { tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { readRegion, regionLimit, stopRegions, type StopRegion } from '../domain/stop-regions';
import { usePlaces } from './use-itinerary';
import { useTrips } from './use-trips';

const task = 'stop-alerts';
const { itinerary } = repositories;

type Event = { eventType: Location.GeofencingEventType; region: Location.LocationRegion };

TaskManager.defineTask<Event>(task, async ({ data, error }) => {
  if (error || !data || data.eventType !== Location.GeofencingEventType.Enter || !data.region.identifier) return;
  const { tripId, stopId, name } = readRegion(data.region.identifier);
  const key = `stop-alert:${stopId}:${toIso(new Date())}`;
  if (Storage.getItemSync(key)) return;
  Storage.setItemSync(key, 'sent');
  await notify(`You’re near ${name}`, 'Open Doka and check in to collect your points.', `/trip/${tripId}/journey`);
});

async function watchStops(regions: StopRegion[]) {
  const isWatching = await Location.hasStartedGeofencingAsync(task).catch(() => false);
  const { granted } = await Location.getBackgroundPermissionsAsync();
  if (!regions.length || !granted) {
    if (isWatching) await Location.stopGeofencingAsync(task);
    return;
  }
  await Location.startGeofencingAsync(
    task,
    regions.slice(0, regionLimit).map((region) => ({ ...region, notifyOnEnter: true, notifyOnExit: false })),
  );
}

export async function askBackgroundLocation() {
  const front = await Location.requestForegroundPermissionsAsync();
  if (!front.granted) return false;
  const back = await Location.requestBackgroundPermissionsAsync();
  return back.granted;
}

export function useStopAlerts(isSignedIn: boolean) {
  const isOn = useAlertSettings((state) => state.nearby);
  const trips = useTrips();
  const places = usePlaces();
  const active = isSignedIn && isOn ? (trips.data ?? []).filter((trip) => trip.status === 'active') : [];
  const days = useQueries({
    queries: active.map((trip) => ({ queryKey: tripKeys.days(trip.id), queryFn: () => itinerary.days(trip.id) })),
  });
  const stops = useQueries({
    queries: active.map((trip) => ({ queryKey: tripKeys.stops(trip.id), queryFn: () => itinerary.stops(trip.id) })),
  });
  const isLoading =
    isSignedIn &&
    isOn &&
    (!trips.isSuccess || !places.isSuccess || [...days, ...stops].some((query) => !query.isSuccess));
  const today = toIso(new Date());
  const regions = active.flatMap((trip, index) =>
    stopRegions(trip, days[index]?.data ?? [], stops[index]?.data ?? [], places.data ?? [], today),
  );
  const signature = isLoading ? '' : JSON.stringify(regions);

  useEffect(() => {
    if (signature) watchStops(JSON.parse(signature) as StopRegion[]).catch(() => undefined);
  }, [signature]);
}
