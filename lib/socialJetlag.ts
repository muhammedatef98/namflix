/**
 * Social jetlag — how far the body clock shifts between work days and free days.
 *
 * Wittmann, Dinich, Merrow & Roenneberg (2006, Chronobiol Int): the gap between
 * mid-sleep on free days and on work days ("social jetlag") was linked to worse
 * sleep quality and wellbeing. This is a simplified version of the Munich
 * ChronoType Questionnaire measure, computed from the user's own diary.
 */

const MINUTES_PER_DAY = 1440;
/** Clock times are measured from 18:00 so a night stays one continuous span. */
const ANCHOR_MIN = 18 * 60;
/** Fewer nights of either kind than this and an average is just noise. */
export const MIN_NIGHTS_EACH = 2;
/** Above one hour, the shift is large enough to be worth acting on. */
export const NOTABLE_JETLAG_MIN = 60;

export interface MidsleepNight {
  /** Bedtime, minutes after midnight. */
  bedMin: number;
  /** Minutes taken to fall asleep. */
  latencyMin: number;
  /** Total sleep time in minutes. */
  tst: number;
  /** True when the morning after was a day off. */
  freeDay: boolean;
}

export interface JetlagResult {
  /** Absolute difference in minutes between free-day and work-day mid-sleep. */
  minutes: number;
  /** Free-day mid-sleep minus work-day mid-sleep: positive means later on free days. */
  shift: number;
}

const fromAnchor = (clockMin: number): number =>
  (((clockMin - ANCHOR_MIN) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

/** Mid-sleep in minutes after 18:00: sleep onset plus half the sleep. */
export function midsleep(night: MidsleepNight): number {
  return fromAnchor(night.bedMin + night.latencyMin) + night.tst / 2;
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Null until there are at least MIN_NIGHTS_EACH work nights and free nights. */
export function socialJetlag(nights: readonly MidsleepNight[]): JetlagResult | null {
  const free = nights.filter((n) => n.freeDay).map(midsleep);
  const work = nights.filter((n) => !n.freeDay).map(midsleep);
  if (free.length < MIN_NIGHTS_EACH || work.length < MIN_NIGHTS_EACH) return null;
  const shift = Math.round(mean(free) - mean(work));
  return { minutes: Math.abs(shift), shift };
}
