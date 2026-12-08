/**
 * Warm-bath timing — passive body heating before bed.
 *
 * Haghayegh et al. (2019, Sleep Med Rev, meta-analysis of 17 studies): water at
 * 40–42.5 °C, scheduled 1–2 h before bedtime, for as little as 10 min, shortened
 * sleep-onset latency. Mechanism: blood is drawn to the hands and feet, heat is
 * shed, and core temperature falls — the body's own pre-sleep signal.
 */

const MINUTES_PER_DAY = 1440;

export const BATH_TEMP_MIN_C = 40;
export const BATH_TEMP_MAX_C = 42.5;
export const BATH_MIN_DURATION_MIN = 10;
/** Earliest start: two hours before bed. */
export const BATH_EARLIEST_BEFORE_MIN = 120;
/** Latest start: one hour before bed. */
export const BATH_LATEST_BEFORE_MIN = 60;

export interface BathWindow {
  /** Earliest time to step in, minutes after midnight. */
  start: number;
  /** Latest time to step in, minutes after midnight. */
  end: number;
}

const wrap = (m: number): number => ((m % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

export function bathWindow(bedMin: number): BathWindow {
  return {
    start: wrap(bedMin - BATH_EARLIEST_BEFORE_MIN),
    end: wrap(bedMin - BATH_LATEST_BEFORE_MIN),
  };
}
