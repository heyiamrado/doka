import * as Location from 'expo-location';
import { useEffect } from 'react';
import { create } from 'zustand';

import { useLocationAccess } from './location-access';

export type Fix = { lat: number; lng: number; at: string };

export const useGps = create<{ fix?: Fix }>(() => ({ fix: undefined }));

export async function askLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  const access = status === 'granted' ? 'granted' : 'denied';
  useLocationAccess.getState().setAccess(access);
  return access;
}

export function useGpsWatch() {
  const access = useLocationAccess((state) => state.access);

  useEffect(() => {
    Location.getForegroundPermissionsAsync()
      .then(({ status }) => {
        if (status === 'granted') useLocationAccess.getState().setAccess('granted');
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (access !== 'granted') return;
    let isLive = true;
    let subscription: Location.LocationSubscription | undefined;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, distanceInterval: 20 },
      ({ coords, timestamp }) =>
        useGps.setState({
          fix: { lat: coords.latitude, lng: coords.longitude, at: new Date(timestamp).toISOString() },
        }),
    )
      .then((watch) => {
        if (isLive) subscription = watch;
        else watch.remove();
      })
      .catch(() => undefined);
    return () => {
      isLive = false;
      subscription?.remove();
    };
  }, [access]);
}
