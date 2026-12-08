import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * The user's usual bedtime, shared by every planning tool (caffeine, bath) so
 * it is chosen once. Falls back to the caffeine tool's older key.
 */

const STORE_KEY = 'namflix.bedtime';
const LEGACY_KEY = 'namflix.caffeineBed';
const DEFAULT_BED: Bedtime = { hour: 23, minute: 0 };

export interface Bedtime {
  hour: number;
  minute: number;
}

const isBedtime = (v: unknown): v is Bedtime =>
  !!v &&
  typeof (v as Bedtime).hour === 'number' &&
  typeof (v as Bedtime).minute === 'number' &&
  (v as Bedtime).hour >= 0 &&
  (v as Bedtime).hour < 24 &&
  (v as Bedtime).minute >= 0 &&
  (v as Bedtime).minute < 60;

export function useStoredBedtime(): [Bedtime, (next: Bedtime) => void] {
  const [bed, setBed] = useState<Bedtime>(DEFAULT_BED);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      AsyncStorage.multiGet([STORE_KEY, LEGACY_KEY])
        .then(([[, current], [, legacy]]) => {
          const raw = current ?? legacy;
          const parsed: unknown = raw ? JSON.parse(raw) : null;
          if (alive && isBedtime(parsed)) setBed(parsed);
        })
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, []),
  );

  const update = useCallback((next: Bedtime) => {
    setBed(next);
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  return [bed, update];
}
