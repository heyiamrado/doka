import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

const channelId = 'alerts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const ready =
  Platform.OS === 'android'
    ? Notifications.setNotificationChannelAsync(channelId, {
        name: 'Alerts',
        description: 'Budget alerts and stops you are close to',
        importance: AndroidImportance.HIGH,
        lightColor: '#2A5CF2',
      }).catch(() => undefined)
    : Promise.resolve(undefined);

export async function canNotify() {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

export async function askNotifications() {
  await ready;
  if (await canNotify()) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

export async function notify(title: string, body: string, url: string) {
  await ready;
  if (!(await canNotify())) return;
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { url } },
    trigger: Platform.OS === 'android' ? { channelId } : null,
  });
}

const open = (response: Notifications.NotificationResponse | null) => {
  const url = response?.notification.request.content.data?.url;
  if (typeof url === 'string') router.push(url as Href);
};

export function useNotificationLinks(isReady: boolean) {
  useEffect(() => {
    if (!isReady) return;
    open(Notifications.getLastNotificationResponse());
    Notifications.clearLastNotificationResponse();
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [isReady]);
}
