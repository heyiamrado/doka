import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';

import { useLocationAccess, type Access } from './location-access';

export type Fix = { lat: number; lng: number; at: string; isMocked?: boolean };

export const useGps = create<{ fix?: Fix; precise: number }>(() => ({ fix: undefined, precise: 0 }));

const modes = {
  saver: { accuracy: Location.Accuracy.Balanced, distanceInterval: 25, timeInterval: 15000 },
  precise: { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5, timeInterval: 2000 },
};

export function usePreciseGps() {
  useEffect(() => {
    useGps.setState((state) => ({ precise: state.precise + 1 }));
    return () => useGps.setState((state) => ({ precise: state.precise - 1 }));
  }, []);
}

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
  const isPrecise = useGps((state) => state.precise > 0);
  const [isActive, setActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    syncLocation();
    const listener = AppState.addEventListener('change', (state) => {
      setActive(state === 'active');
      if (state === 'active') syncLocation();
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (access !== 'granted' || !isActive) return;
    let isLive = true;
    let subscription: Location.LocationSubscription | undefined;
    Location.watchPositionAsync(isPrecise ? modes.precise : modes.saver, ({ coords, timestamp, mocked }) =>
      useGps.setState({
        fix: {
          lat: coords.latitude,
          lng: coords.longitude,
          at: new Date(timestamp).toISOString(),
          isMocked: !!mocked,
        },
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
  }, [access, isActive, isPrecise]);
}
