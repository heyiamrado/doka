import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { drain, type Handlers } from './drain';
import { outbox } from './store';

const every = 30_000;

export function useOutbox(handlers: Handlers, onSynced: (tripIds: string[]) => void, isOn: boolean) {
  useEffect(() => {
    if (!isOn) return;
    const flush = () => drain(handlers).then((tripIds) => tripIds.length && onSynced(tripIds));
    flush();
    const app = AppState.addEventListener('change', (state) => state === 'active' && flush());
    const net = NetInfo.addEventListener((state) => state.isInternetReachable && flush());
    const added = outbox.subscribe((next, prev) => next.commands.length > prev.commands.length && flush());
    const timer = setInterval(() => outbox.getState().commands.length && flush(), every);
    return () => {
      app.remove();
      net();
      added();
      clearInterval(timer);
    };
  }, [handlers, onSynced, isOn]);
}
