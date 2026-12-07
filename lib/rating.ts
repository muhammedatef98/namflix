/**
 * Smart, respectful rating prompt. We only ever ask after a genuine positive
 * moment (the user reported sleeping easily), never at random, never on launch,
 * and only once the user has had a few good nights. We ask at most once per
 * long cooldown and stop asking entirely once they act.
 *
 * On-device bookkeeping (AsyncStorage). The native prompt comes from
 * expo-store-review, which Apple/Google rate-limit on their side too.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

const GOOD_NIGHTS_KEY = 'namflix.rating.goodNights';
const LAST_PROMPT_KEY = 'namflix.rating.lastPrompt';
const DONE_KEY = 'namflix.rating.done';

// Ask only after this many self-reported easy nights, and never more often
// than the cooldown.
const MIN_GOOD_NIGHTS = 3;
const COOLDOWN_MS = 1000 * 60 * 60 * 24 * 60; // 60 days

async function getNumber(key: string): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

/**
 * Record a good night and, if the conditions are right, show the native
 * review prompt. Call this when the user reports sleeping easily. Returns true
 * if a prompt was requested.
 */
export async function registerGoodNightAndMaybePrompt(): Promise<boolean> {
  try {
    const done = await AsyncStorage.getItem(DONE_KEY);
    if (done) return false;

    const goodNights = (await getNumber(GOOD_NIGHTS_KEY)) + 1;
    await AsyncStorage.setItem(GOOD_NIGHTS_KEY, String(goodNights));
    if (goodNights < MIN_GOOD_NIGHTS) return false;

    const lastPrompt = await getNumber(LAST_PROMPT_KEY);
    if (lastPrompt && Date.now() - lastPrompt < COOLDOWN_MS) return false;

    const available = await StoreReview.isAvailableAsync();
    const hasAction = await StoreReview.hasAction();
    if (!available || !hasAction) return false;

    await StoreReview.requestReview();
    await AsyncStorage.setItem(LAST_PROMPT_KEY, String(Date.now()));
    // Assume the system honored it; don't nag again for a long while.
    await AsyncStorage.setItem(DONE_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

/** The store listing URL, for an explicit "Rate" button in Settings. */
export function storeListingUrl(): string | null {
  // Filled in once the listings are live; kept here so the button has a home.
  if (Platform.OS === 'ios') return null;
  if (Platform.OS === 'android') return 'market://details?id=com.namflix.app';
  return null;
}
