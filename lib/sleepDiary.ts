import AsyncStorage from '@react-native-async-storage/async-storage';
import { nightKey } from '@/lib/nightTracking';
import { socialJetlag, type JetlagResult, type MidsleepNight } from '@/lib/socialJetlag';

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
  /** Bedtime and sleep latency, kept so mid-sleep (social jetlag) can be computed. */
  bedMin?: number;
  latencyMin?: number;
  /** True when the morning after this night was a day off. */
  freeDay?: boolean;
  /** How many times the person woke in the night (4 means 4 or more). */
  wakeups?: number;
  /** How they feel on waking. */
  feel?: MorningFeel;
}

export type MorningFeel = 'rested' | 'ok' | 'tired' | 'drained';
export const MORNING_FEELS: readonly MorningFeel[] = ['rested', 'ok', 'tired', 'drained'];

export interface DiaryTiming {
  bedMin: number;
  latencyMin: number;
  freeDay: boolean;
  wakeups?: number;
  feel?: MorningFeel;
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
export async function saveDiaryEntry(
  result: DiaryResult,
  timing?: DiaryTiming,
  now: Date = new Date(),
): Promise<DiaryEntry[]> {
  const night = lastNightKey(now);
  const entry: DiaryEntry = { night, se: result.se, tib: result.tib, tst: result.tst, ...timing };
  const rest = (await loadDiary()).filter((e) => e.night !== night);
  const next = [entry, ...rest].slice(0, MAX_ENTRIES);
  await AsyncStorage.setItem(STORE_KEY, JSON.stringify(next));
  return next;
}

/** The diary is filled in the morning about the night that has just ended. */
function lastNightKey(now: Date): string {
  return nightKey(new Date(now.getTime() - 12 * 60 * 60 * 1000));
}

/** The last `n` night keys, newest first, starting with the night just ended. */
export function recentNightKeys(n: number, now: Date = new Date()): string[] {
  const [y, m, d] = lastNightKey(now).split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(y, m - 1, d - i);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
}

/** True when the newest entry is for the night that has just ended. */
export function hasLoggedLastNight(entries: readonly DiaryEntry[], now: Date = new Date()): boolean {
  return entries[0]?.night === lastNightKey(now);
}

/** Social jetlag over the entries that carry timing data (older entries do not). */
export function diaryJetlag(entries: readonly DiaryEntry[]): JetlagResult | null {
  const nights: MidsleepNight[] = entries.flatMap((e) =>
    typeof e.bedMin === 'number' &&
    typeof e.latencyMin === 'number' &&
    typeof e.tst === 'number' &&
    typeof e.freeDay === 'boolean'
      ? [{ bedMin: e.bedMin, latencyMin: e.latencyMin, tst: e.tst, freeDay: e.freeDay }]
      : [],
  );
  return socialJetlag(nights);
}
