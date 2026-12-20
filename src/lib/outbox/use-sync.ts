import { useNetInfo } from '@react-native-community/netinfo';
import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import { outbox } from './store';

export const useIsOffline = () => useNetInfo().isInternetReachable === false;

export const useCommands = (tripId?: string) =>
  useStore(
    outbox,
    useShallow(({ commands }) => (tripId ? commands.filter((item) => item.tripId === tripId) : commands)),
  );
