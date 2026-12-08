import AsyncStorage from '@react-native-async-storage/async-storage';
import { nightKey } from '@/lib/nightTracking';

/**
 * Sleep diary — the measurement at the heart of CBT-I.
 *
 * Sleep efficiency (SE) = total sleep time ÷ time in bed. Sleep-restriction
 * therapy (Spielman et al., 1987) adjusts the sleep window weekly from it:
 * ≥85% widen by 15 min, 83–85% hold, <83% keep it tight. Pure functions here
 * are unit-tested; storage is a small newest-first list in AsyncStorage.
 */

const STORE_KEY = 'namflix.sleepDiary';
const MAX_ENTRIES = 60;
const MINUTES_PER_DAY = 1440;
export const HIGH_SE = 85;
export const MID_SE = 83;

export interface DiaryInput {
  bedMin: number; // minutes after midnight
  wakeMin: number;
  latencyMin: number;
  awakeMin: number;
}

export interface DiaryResult {
  tib: number; // time in bed, minutes
  tst: number; // total sleep time, minutes
  se: number | null; // percent, null when time in bed is zero
}

export interface DiaryEntry {
  night: string;
  se: number | null;
  tib?: number;
  tst?: number;
}

export type EfficiencyBand = 'high' | 'mid' | 'low';

export function sleepEfficiency(input: DiaryInput): DiaryResult {
  const tib = (((input.wakeMin - input.bedMin) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  if (tib === 0) return { tib: 0, tst: 0, se: null };
  const tst = Math.max(0, tib - input.latencyMin - input.awakeMin);
  return { tib, tst, se: Math.round((tst / tib) * 100) };
}

export function efficiencyBand(se: number): EfficiencyBand {
  if (se >= HIGH_SE) return 'high';
  if (se >= MID_SE) return 'mid';
  return 'low';
}

/** Mean SE of the newest `n` entries that have one; null when there are none. */
export function averageEfficiency(entries: readonly DiaryEntry[], n: number): number | null {
  const values = entries
    .slice(0, n)
    .map((e) => e.se)
    .filter((se): se is number => typeof se === 'number');
  if (values.length === 0) return null;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

export async function loadDiary(): Promise<DiaryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as DiaryEntry[]) : [];
  } catch {
    return [];
  }
}

/** Save (or replace) last night's entry. Returns the updated newest-first list. */
export async function saveDiaryEntry(result: DiaryResult, now: Date = new Date()): Promise<DiaryEntry[]> {
  // The diary is filled in the morning about the night just ended.
  const yesterday = new Date(now.getTime() - 12 * 60 * 60 * 1000);
  const night = nightKey(yesterday);
  const entry: DiaryEntry = { night, se: result.se, tib: result.tib, tst: result.tst };
  const rest = (await loadDiary()).filter((e) => e.night !== night);
  const next = [entry, ...rest].slice(0, MAX_ENTRIES);
  await AsyncStorage.setItem(STORE_KEY, JSON.stringify(next));
  return next;
}
