/**
 * Smart, respectful rating prompt.
 *
 * We ask only right after a real accomplishment — a night logged in the diary,
 * a good night reported in the morning check-in, or a night of the 14-night
 * program completed — never on launch and never at random. On top of that:
 *
 * - the person must have used the app on at least MIN_USES separate launches,
 * - and we ask at most once per COOLDOWN_DAYS; the last request time is stored.
 *
 * Apple and Google rate-limit the native sheet on their side as well, so a
 * request is a request, not a guarantee the sheet appears.
 *
 * Everything is on-device (AsyncStorage); nothing is sent anywhere.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

const USES_KEY = 'namflix.rating.uses';
const LAST_PROMPT_KEY = 'namflix.rating.lastPrompt';

/** Launches required before we ever ask. */
export const MIN_USES = 3;
/** Minimum gap between two requests. */
export const COOLDOWN_DAYS = 60;
const DAY_MS = 86_400_000;

/** What just happened — kept for readability at the call sites. */
export type ReviewMoment = 'diaryLogged' | 'goodNight' | 'programNight';

export interface ReviewState {
  uses: number;
  /** Epoch ms of the last request, 0 if never. */
  lastPrompt: number;
}

/** Pure decision, so the rules are testable without the native module. */
export function shouldAskForReview(state: ReviewState, now: number = Date.now()): boolean {
  if (state.uses < MIN_USES) return false;
  if (state.lastPrompt > 0 && now - state.lastPrompt < COOLDOWN_DAYS * DAY_MS) return false;
  return true;
}

async function getNumber(key: string): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

/** How many launches so far — other gentle asks wait on this too. */
export async function getAppUses(): Promise<number> {
  return getNumber(USES_KEY);
}

/** Count one use of the app. Call once per launch. */
export async function recordAppUse(): Promise<void> {
  const uses = await getNumber(USES_KEY);
  await AsyncStorage.setItem(USES_KEY, String(uses + 1)).catch(() => undefined);
}

/**
 * Call right after a positive accomplishment. Shows the native review sheet if
 * the rules allow it and records the time. Returns true if a request was made.
 */
export async function maybeAskForReview(_moment: ReviewMoment): Promise<boolean> {
  try {
    const state: ReviewState = {
      uses: await getNumber(USES_KEY),
      lastPrompt: await getNumber(LAST_PROMPT_KEY),
    };
    if (!shouldAskForReview(state)) return false;

    const [available, hasAction] = await Promise.all([
      StoreReview.isAvailableAsync(),
      StoreReview.hasAction(),
    ]);
    if (!available || !hasAction) return false;

    // Record first: if the sheet throws we still don't retry for 60 days.
    await AsyncStorage.setItem(LAST_PROMPT_KEY, String(Date.now()));
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  }
}

/** The store listing URL, for an explicit "Rate" button in Settings. */
export function storeListingUrl(): string | null {
  if (Platform.OS === 'ios') return 'https://apps.apple.com/app/id6794132000?action=write-review';
  if (Platform.OS === 'android') return 'market://details?id=com.namflix.app';
  return null;
}
