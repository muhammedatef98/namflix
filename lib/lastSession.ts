/**
 * Remembers the last sound the user played and the last mixer blend, so the
 * home screen can offer a one-tap "pick up where you left off". On-device
 * only (AsyncStorage); nothing leaves the phone.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_TRACK_KEY = 'namflix.lastTrack';
const LAST_MIX_KEY = 'namflix.lastMix';

/** Store the most recently played single track id. */
export async function rememberLastTrack(trackId: string): Promise<void> {
  await AsyncStorage.setItem(LAST_TRACK_KEY, trackId).catch(() => undefined);
}

export async function getLastTrack(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(LAST_TRACK_KEY);
  } catch {
    return null;
  }
}

/** Store the most recent mixer blend (ordered track ids). */
export async function rememberLastMix(trackIds: string[]): Promise<void> {
  if (trackIds.length === 0) return;
  await AsyncStorage.setItem(LAST_MIX_KEY, JSON.stringify(trackIds)).catch(() => undefined);
}

export async function getLastMix(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(LAST_MIX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}
