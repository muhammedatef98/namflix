/**
 * Optional, write-only sync to Health Connect (Android; iOS has no health store).
 *
 * Off until the person turns it on in Settings. Writes two things only:
 *   - a sleep session from a sleep-diary entry (sleep onset → wake), and
 *   - mindful minutes after a breathing / relaxation session of a minute or more.
 * Nothing is ever read, and nothing leaves the device except into the OS
 * health store. Every write failure is swallowed: health sync must never break
 * the diary or a breathing session.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { bridge } from './bridge';

export const HEALTH_ENABLED_KEY = 'namflix.health.enabled';
/** Last diary night written, so re-saving the same morning doesn't duplicate it. */
const LAST_SLEEP_NIGHT_KEY = 'namflix.health.lastSleepNight';
/** Shorter sessions aren't worth a Health entry. */
export const MIN_MINDFUL_SECONDS = 60;
const MINUTES_PER_DAY = 1440;

export async function isHealthEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(HEALTH_ENABLED_KEY)) === '1';
  } catch {
    return false;
  }
}

export const isHealthAvailable = (): Promise<boolean> => bridge.isAvailable();

/** Turn sync on (asks the OS for permission) or off. Returns the new state. */
export async function setHealthEnabled(on: boolean): Promise<boolean> {
  if (!on) {
    await AsyncStorage.setItem(HEALTH_ENABLED_KEY, '0').catch(() => undefined);
    return false;
  }
  let granted = false;
  try {
    granted = (await bridge.isAvailable()) && (await bridge.requestWrite());
  } catch {
    granted = false;
  }
  await AsyncStorage.setItem(HEALTH_ENABLED_KEY, granted ? '1' : '0').catch(() => undefined);
  return granted;
}

/**
 * The sleep interval a diary entry describes. `night` is the evening's date
 * (YYYY-MM-DD); bedtime before noon is taken as after midnight. Sleep starts
 * after the time it took to fall asleep and ends at the wake time.
 */
export function diarySleepInterval(
  night: string,
  bedMin: number,
  wakeMin: number,
  latencyMin: number,
): { start: Date; end: Date } | null {
  const [y, m, d] = night.split('-').map(Number);
  if (!y || !m || !d) return null;
  const evening = new Date(y, m - 1, d, 0, 0, 0, 0);
  const bedOffset = bedMin < 12 * 60 ? bedMin + MINUTES_PER_DAY : bedMin;
  const inBed = ((wakeMin - bedMin) % MINUTES_PER_DAY + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  if (inBed === 0) return null;
  const startMin = bedOffset + Math.min(latencyMin, inBed);
  const endMin = bedOffset + inBed;
  if (endMin <= startMin) return null;
  return {
    start: new Date(evening.getTime() + startMin * 60_000),
    end: new Date(evening.getTime() + endMin * 60_000),
  };
}

export async function syncDiaryNight(
  night: string,
  bedMin: number,
  wakeMin: number,
  latencyMin: number,
): Promise<void> {
  if (!(await isHealthEnabled())) return;
  const interval = diarySleepInterval(night, bedMin, wakeMin, latencyMin);
  if (!interval) return;
  const last = await AsyncStorage.getItem(LAST_SLEEP_NIGHT_KEY).catch(() => null);
  if (last === night) return;
  try {
    await bridge.writeSleep(interval.start, interval.end);
    await AsyncStorage.setItem(LAST_SLEEP_NIGHT_KEY, night);
  } catch {
    // permission withdrawn or store unavailable — the diary itself is saved
  }
}

export async function syncMindfulSession(start: Date, end: Date): Promise<void> {
  if ((end.getTime() - start.getTime()) / 1000 < MIN_MINDFUL_SECONDS) return;
  if (!(await isHealthEnabled())) return;
  await bridge.writeMindful(start, end).catch(() => undefined);
}
