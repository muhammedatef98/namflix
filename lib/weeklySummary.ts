/**
 * "This week you slept well on N nights" — a small, honest weekly mirror.
 *
 * A night counts as good when the person said so: a diary morning feeling of
 * rested/ok, a diary sleep efficiency ≥ 85 %, or an "easy" morning check-in.
 * Nights with no answer are not counted either way.
 */
import { HIGH_SE, recentNightKeys, type DiaryEntry } from '@/lib/sleepDiary';
import type { NightRecord } from '@/lib/nightTracking';

export interface WeekSummary {
  /** Good nights in the last 7. */
  good: number;
  /** Nights in the last 7 with any answer. */
  tracked: number;
  /** The same two numbers for the 7 nights before. */
  prevGood: number;
  prevTracked: number;
}

type Verdict = 'good' | 'notGood' | null;

function verdict(entry: DiaryEntry | undefined, night: NightRecord | undefined): Verdict {
  if (entry?.feel) return entry.feel === 'rested' || entry.feel === 'ok' ? 'good' : 'notGood';
  if (typeof entry?.se === 'number') return entry.se >= HIGH_SE ? 'good' : 'notGood';
  if (night?.rating) return night.rating === 'easy' ? 'good' : 'notGood';
  return null;
}

export function weekSummary(
  entries: readonly DiaryEntry[],
  nights: readonly NightRecord[],
  now: Date = new Date(),
): WeekSummary {
  const diary = new Map(entries.map((e) => [e.night, e]));
  const rated = new Map(nights.map((n) => [n.night, n]));
  const keys = recentNightKeys(14, now);
  const count = (slice: string[]) => {
    const v = slice.map((k) => verdict(diary.get(k), rated.get(k)));
    return { good: v.filter((x) => x === 'good').length, tracked: v.filter((x) => x !== null).length };
  };
  const cur = count(keys.slice(0, 7));
  const prev = count(keys.slice(7));
  return { good: cur.good, tracked: cur.tracked, prevGood: prev.good, prevTracked: prev.tracked };
}

/** Worth showing once there are at least two answered nights this week. */
export const MIN_TRACKED_TO_SHOW = 2;
