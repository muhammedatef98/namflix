/**
 * Caffeine cutoff. Caffeine's half-life is ~5 h, and a dose taken even 6 h
 * before bed measurably reduces total sleep (Drake et al., 2013). We use an
 * 8-hour margin so most of it has cleared by lights-out.
 */

export const CAFFEINE_MARGIN_H = 8;
const MINUTES_PER_DAY = 1440;

/** Last minute-of-day to have caffeine for a given target sleep time. */
export function caffeineCutoff(bedMin: number): number {
  const raw = bedMin - CAFFEINE_MARGIN_H * 60;
  return ((raw % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}
