import * as Location from 'expo-location';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';

import { useLocationAccess, type Access } from './location-access';

export type Fix = { lat: number; lng: number; at: string };

export const useGps = create<{ fix?: Fix }>(() => ({ fix: undefined }));

const accessOf = ({ status, canAskAgain }: Location.LocationPermissionResponse): Access =>
  status === 'granted' ? 'granted' : status === 'denied' && !canAskAgain ? 'denied' : 'unknown';

const remember = (response: Location.LocationPermissionResponse) => {
  const access = accessOf(response);
  useLocationAccess.getState().setAccess(access);
  return access;
};

export const askLocation = async () => remember(await Location.requestForegroundPermissionsAsync());

const syncLocation = () =>
  Location.getForegroundPermissionsAsync()
    .then(remember)
    .catch(() => undefined);

export function useGpsWatch() {
  const access = useLocationAccess((state) => state.access);

  useEffect(() => {
    syncLocation();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncLocation();
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (access !== 'granted') return;
    let isLive = true;
    let subscription: Location.LocationSubscription | undefined;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 3000 },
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
