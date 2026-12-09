/**
 * Sleep timer maths, shared by the single-sound player and the mixer.
 * The sound doesn't stop at the end of the timer; it fades out gradually over
 * the last few minutes, so the drop in volume doesn't wake anyone.
 */
export const TIMER_OPTIONS = [15, 30, 45, 60, 90, 120] as const;
export const FADE_TICK_MS = 500;
/**
 * With a gentle wake-up set, the timer settles at this near-silent level
 * instead of stopping, so the app stays running to fade the morning sound in.
 */
export const WHISPER_VOLUME = 0.02;

/** How long the final fade lasts for a timer of `min` minutes. */
export function fadeMsFor(min: number): number {
  if (min <= 15) return 60_000;
  if (min <= 30) return 2 * 60_000;
  return 4 * 60_000;
}

/** When the fade starts, counted from the moment the timer is set. */
export function fadeStartMs(min: number): number {
  return Math.max(0, min * 60_000 - fadeMsFor(min));
}

/**
 * Volume `elapsed` ms into a fade that starts at `from`. Eased (quadratic) so
 * most of the drop happens early, while the change is still easy not to notice.
 */
export function fadedVolume(from: number, elapsedMs: number, fadeMs: number): number {
  if (fadeMs <= 0) return 0;
  const p = Math.min(1, Math.max(0, elapsedMs / fadeMs));
  return from * (1 - p) * (1 - p);
}

/** Whole minutes left until `endsAt`, rounded up, never below 0. */
export function minutesLeft(endsAt: number, now: number = Date.now()): number {
  return Math.max(0, Math.ceil((endsAt - now) / 60_000));
}
