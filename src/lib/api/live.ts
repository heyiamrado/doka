import { Platform } from 'react-native';
import { io, type Socket } from 'socket.io-client';

import { env } from '@/lib/env';

import { authClient } from './client';

export type Topic = 'trip' | 'members' | 'itinerary' | 'budget' | 'money' | 'points' | 'photos';

type Change = { tripId: string; topic: Topic };

let live: Promise<Socket> | undefined;

const connect = async () => {
  const isWeb = Platform.OS === 'web';
  return io(env().apiUrl, {
    path: '/live',
    transports: ['websocket'],
    withCredentials: isWeb,
    ...(isWeb ? {} : { extraHeaders: { Cookie: await authClient().getCookie() } }),
  });
};

export function watchTrip(tripId: string, onChange: (topic: Topic) => void) {
  let socket: Socket | undefined;
  let isOn = true;
  const watch = () => socket?.emit('watch', tripId);
  const changed = (change: Change) => {
    if (change.tripId === tripId) onChange(change.topic);
  };
  const missed = () => onChange('trip');

  void (live ??= connect()).then((opened) => {
    if (!isOn) return;
    socket = opened;
    socket.on('connect', watch);
    socket.on('changed', changed);
    socket.io.on('reconnect', missed);
    if (socket.connected) watch();
  });

  return () => {
    isOn = false;
    socket?.emit('unwatch', tripId);
    socket?.off('connect', watch);
    socket?.off('changed', changed);
    socket?.io.off('reconnect', missed);
  };
}

export async function closeLive() {
  const socket = await live;
  live = undefined;
  socket?.disconnect();
}
