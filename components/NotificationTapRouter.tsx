/**
 * Tapping any Namflix notification opens the thing it talked about (see
 * lib/notificationTap.ts). Handles taps while the app is running and the tap
 * that launched it from closed. Renders nothing.
 */
import { useEffect, useRef } from 'react';
import { Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { pendingCheckIn } from '@/lib/nightTracking';
import { resolveNotificationTap } from '@/lib/notificationTap';

/** Lets the navigator mount before a cold-start tap navigates. */
const COLD_START_DELAY_MS = 600;

export function NotificationTapRouter() {
  const router = useRouter();
  // One tap is handled once, even if both the listener and the cold-start
  // check report it.
  const handled = useRef(new Set<string>());

  useEffect(() => {
    let alive = true;

    const handle = async (res: Notifications.NotificationResponse) => {
      if (res.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      const key = `${res.notification.request.identifier}:${res.notification.date}`;
      if (handled.current.has(key)) return;
      handled.current.add(key);
      Notifications.clearLastNotificationResponseAsync().catch(() => undefined);

      const data = res.notification.request.content.data as Record<string, unknown> | undefined;
      const hasPendingCheckIn = (await pendingCheckIn().catch(() => null)) !== null;
      const tap = resolveNotificationTap(data, {
        hasPendingCheckIn,
        platform: Platform.OS === 'android' ? 'android' : 'ios',
      });
      if (!alive || !tap) return;
      if (tap.kind === 'url') {
        Linking.openURL(tap.url).catch(() => undefined);
      } else {
        router.navigate(tap.route as never);
      }
    };

    const sub = Notifications.addNotificationResponseReceivedListener((res) => void handle(res));
    const coldStart = setTimeout(() => {
      Notifications.getLastNotificationResponseAsync()
        .then((res) => {
          if (res) void handle(res);
        })
        .catch(() => undefined);
    }, COLD_START_DELAY_MS);

    return () => {
      alive = false;
      sub.remove();
      clearTimeout(coldStart);
    };
  }, [router]);

  return null;
}
