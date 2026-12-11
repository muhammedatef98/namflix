/**
 * Sleep mode: silence the phone, then dim to the calm Night Screen.
 *
 * iOS does not let an app switch on a Focus (Sleep / Do Not Disturb) itself.
 * The allowed route is a Shortcut the person owns: we ask the Shortcuts app to
 * run one named "Namflix Sleep" (its "Set Focus" action does the work) and use
 * x-callback-url so Shortcuts sends us back afterwards:
 *   - x-success → namflix://sleep-mode?status=ok    → the dim Night Screen
 *   - x-error   → namflix://sleep-mode?status=error → the shortcut is not
 *     installed: open its iCloud page so it can be added in one tap. Only if
 *     that cannot open do we show the Control Center fallback.
 *   - x-cancel  → namflix://sleep-mode?status=cancel → back to Home.
 *
 * Android has no Shortcuts app; there we open the system Do Not Disturb
 * settings and go straight to the dim screen.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Platform } from 'react-native';

/**
 * Must match the shared shortcut's name exactly as iCloud stores it
 * ("Namflix Sleep", lower-case f) — that is the name it installs under.
 */
export const SLEEP_SHORTCUT_NAME = 'Namflix Sleep';

/** iCloud page of the ready-made shortcut; opens Shortcuts' "Add Shortcut". */
export const SLEEP_SHORTCUT_ICLOUD_URL = 'https://www.icloud.com/shortcuts/51ada45d26654d58a363981ea8e5a83d';

const SETUP_SEEN_KEY = 'namflix.sleepMode.setupSeen';
const APP_RETURN = 'namflix://sleep-mode';

/** ok / intent → dim screen; error → fallback help; cancel → back home. */
export type SleepModeStatus = 'ok' | 'error' | 'intent' | 'cancel';

/** The Shortcuts URL that runs our shortcut and calls us back. */
export function runShortcutUrl(name: string = SLEEP_SHORTCUT_NAME): string {
  const q = [
    `name=${encodeURIComponent(name)}`,
    `x-success=${encodeURIComponent(`${APP_RETURN}?status=ok`)}`,
    `x-error=${encodeURIComponent(`${APP_RETURN}?status=error`)}`,
    `x-cancel=${encodeURIComponent(`${APP_RETURN}?status=cancel`)}`,
  ].join('&');
  return `shortcuts://x-callback-url/run-shortcut?${q}`;
}

/** Shortcuts' own "new shortcut" screen, for setting it up by hand. */
export const CREATE_SHORTCUT_URL = 'shortcuts://create-shortcut';

/** Reads a status from a deep-link param; anything unknown counts as ok. */
export function parseStatus(raw: unknown): SleepModeStatus {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (v === 'error') return 'error';
  if (v === 'intent') return 'intent';
  if (v === 'cancel') return 'cancel';
  return 'ok';
}

export async function hasSeenSetup(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(SETUP_SEEN_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function markSetupSeen(): Promise<void> {
  await AsyncStorage.setItem(SETUP_SEEN_KEY, '1').catch(() => undefined);
}

/**
 * Hands off to the Shortcuts app. Resolves false when it could not be opened
 * at all (Shortcuts deleted), so the caller can show the fallback.
 */
export async function runSleepShortcut(): Promise<boolean> {
  try {
    await Linking.openURL(runShortcutUrl());
    return true;
  } catch {
    return false;
  }
}

/**
 * Opens the shortcut's iCloud page (or, if no link is set, the Shortcuts app).
 * Resolves false when nothing could be opened.
 */
export async function openShortcutInstall(): Promise<boolean> {
  try {
    await Linking.openURL(SLEEP_SHORTCUT_ICLOUD_URL || CREATE_SHORTCUT_URL);
    return true;
  } catch {
    return false;
  }
}

/** Android: the system Do Not Disturb screen. Resolves false if unavailable. */
export async function openAndroidDndSettings(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    await Linking.sendIntent('android.settings.ZEN_MODE_SETTINGS');
    return true;
  } catch {
    return false;
  }
}
