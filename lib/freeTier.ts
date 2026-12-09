/**
 * The permanently free tier.
 *
 * A sleep app that shows a padlock on every single thing earns one-star reviews
 * and no word of mouth. These entries stay open to everyone, forever, with no
 * account and no trial: enough to actually get someone through a bad night, so
 * the paywall is an upgrade rather than a toll gate.
 *
 * Everything not listed here is premium. This module is the single source of
 * truth — `useFeatureGate()` reads it, so every surface (home, tools, methods,
 * the boring hub, sound cards) locks and unlocks consistently.
 */

/**
 * Full-screen experiences that never lock. Since Dec 2026 every tool is free:
 * breathing, relaxation, the mind tools, the diary, the sleep window, caffeine
 * and bath timing. Premium is the deeper layer — the full 14-night program,
 * the mixer, stories, Your Path Tonight (/descent), Insights and all sounds.
 */
const FREE_ROUTES: readonly string[] = [
  // Night support
  '/rescue', // 3 a.m. Night Rescue — the moment we most want to be there for
  '/night', // Night Screen — waking in the dark should never hit a paywall
  '/winddown',
  // Breathing & relaxation
  '/breathe',
  '/pmr',
  '/bodyscan',
  '/autogenic',
  '/grounding',
  '/imagery',
  // Mind tools
  '/shuffle',
  '/worry',
  '/todo',
  '/sleepcheck',
  '/science',
  '/count',
  '/suppress',
  '/paradox',
  '/beliefs',
  '/boring', // the hub itself; its individual activities follow this policy
  // Tracking & timing
  '/diary',
  '/window',
  '/caffeine',
  '/bath',
  // The program screen opens for everyone; nights past FREE_PROGRAM_NIGHTS
  // are gated inside it (see isFreeProgramNight).
  '/program',
];

/** Nights of the 14-night program anyone can do without premium. */
export const FREE_PROGRAM_NIGHTS = 3;

export function isFreeProgramNight(n: number): boolean {
  return n >= 1 && n <= FREE_PROGRAM_NIGHTS;
}

/** Sounds that never lock — 15 across every family so the library reads as real. */
const FREE_TRACK_IDS: readonly string[] = [
  'rain-soft',
  'rain-full',
  'rain-window',
  'thunder-distant',
  'waves-real',
  'ocean-swell',
  'brook-real',
  'brown-deep',
  'pink-soft',
  'white-veil',
  'fan-turn',
  'fire-camp',
  'crickets-night',
  'night-hush',
  'cat-purr',
];

const PLAYER_PREFIX = '/player/';

/** Is this sound playable without premium? */
export function isFreeTrack(trackId: string): boolean {
  return FREE_TRACK_IDS.includes(trackId);
}

/** Is this route open to everyone? Accepts player routes too. */
export function isFreeRoute(route: string): boolean {
  const path = route.split('?')[0];
  if (path.startsWith(PLAYER_PREFIX)) return isFreeTrack(path.slice(PLAYER_PREFIX.length));
  return FREE_ROUTES.includes(path);
}
