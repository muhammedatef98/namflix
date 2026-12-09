import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { DEFAULT_BED, loadBedtime, saveBedtime, type Bedtime } from '@/lib/bedtime';

export type { Bedtime } from '@/lib/bedtime';
export { saveBedtime, loadBedtime } from '@/lib/bedtime';

/**
 * The user's usual bedtime as React state, re-read whenever the screen gains
 * focus so a change made elsewhere (Settings, sleep window) shows up.
 */
export function useStoredBedtime(): [Bedtime, (next: Bedtime) => void] {
  const [bed, setBed] = useState<Bedtime>(DEFAULT_BED);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadBedtime().then((stored) => {
        if (alive && stored) setBed(stored);
      });
      return () => {
        alive = false;
      };
    }, []),
  );

  const update = useCallback((next: Bedtime) => {
    setBed(next);
    void saveBedtime(next);
  }, []);

  return [bed, update];
}
