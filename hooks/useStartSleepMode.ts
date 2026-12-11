import { useCallback } from 'react';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { hasSeenSetup, openAndroidDndSettings, runSleepShortcut } from '@/lib/sleepMode';

/** Where sleep mode lands once the phone is quiet: the dim Night Screen. */
export const SLEEP_DIM_ROUTE = '/night?sleepMode=1';

/**
 * The "Turn on sleep mode" action (see lib/sleepMode.ts).
 * iOS: first time → the 3-step setup; after that → run the Shortcut, which
 * calls back into /sleep-mode. Android: Do Not Disturb settings + dim screen.
 */
export function useStartSleepMode() {
  const router = useRouter();

  return useCallback(async () => {
    if (Platform.OS === 'android') {
      router.push(SLEEP_DIM_ROUTE);
      void openAndroidDndSettings();
      return;
    }
    if (!(await hasSeenSetup())) {
      router.push('/sleep-setup');
      return;
    }
    const opened = await runSleepShortcut();
    if (!opened) router.push('/sleep-mode?status=error');
  }, [router]);
}
