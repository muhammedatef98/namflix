/**
 * The person's usual bedtime — one value shared by every planner (caffeine,
 * bath), the sleep-window calculator and the bedtime reminders, so it is chosen
 * once. Whoever set it last wins: the first-run question, Settings, or the
 * sleep-window calculator. Stored on the device only.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const BEDTIME_KEY = 'namflix.bedtime';
/** The caffeine tool's older key, still read as a fallback. */
export const LEGACY_BEDTIME_KEY = 'namflix.caffeineBed';
export const DEFAULT_BED: Bedtime = { hour: 23, minute: 0 };

export interface Bedtime {
  hour: number;
  minute: number;
}

export const isBedtime = (v: unknown): v is Bedtime =>
  !!v &&
  typeof (v as Bedtime).hour === 'number' &&
  typeof (v as Bedtime).minute === 'number' &&
  (v as Bedtime).hour >= 0 &&
  (v as Bedtime).hour < 24 &&
  (v as Bedtime).minute >= 0 &&
  (v as Bedtime).minute < 60;

export async function saveBedtime(next: Bedtime): Promise<void> {
  if (!isBedtime(next)) return;
  await AsyncStorage.setItem(BEDTIME_KEY, JSON.stringify(next)).catch(() => undefined);
}

/** The stored bedtime, or null when none was ever chosen. */
export async function loadBedtime(): Promise<Bedtime | null> {
  try {
    const [[, current], [, legacy]] = await AsyncStorage.multiGet([BEDTIME_KEY, LEGACY_BEDTIME_KEY]);
    const raw = current ?? legacy;
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isBedtime(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
