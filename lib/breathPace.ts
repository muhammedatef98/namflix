/**
 * Breathing paces, in milliseconds.
 *
 * - resonant: ~5.5 breaths/min, even in/out, no hold. Slow breathing near
 *   0.1 Hz maximises heart-rate variability and vagal tone (Lehrer & Gevirtz,
 *   2014; Zaccaro et al., 2018).
 * - 478: Dr Weil's 4-7-8 — long exhale, popular and calming.
 */

export type PaceId = 'resonant' | '478';

export interface Pace {
  inhale: number;
  hold: number;
  exhale: number;
}

export const PACES: Record<PaceId, Pace> = {
  resonant: { inhale: 5500, hold: 0, exhale: 5500 },
  '478': { inhale: 4000, hold: 7000, exhale: 8000 },
};

export const DEFAULT_PACE: PaceId = 'resonant';
export const PACE_STORE_KEY = 'namflix.breathPace';
