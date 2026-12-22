/**
 * Vibration feedback, with an off switch. A drop-in for `expo-haptics`:
 * screens import `* as Haptics from '@/lib/haptics'` and call the same
 * functions, which do nothing while the user has vibrations off in Settings.
 * In bed, a buzz from the phone under the pillow can be enough to wake up.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ExpoHaptics from 'expo-haptics';

export { ImpactFeedbackStyle, NotificationFeedbackType } from 'expo-haptics';

const KEY = 'namflix.haptics';
const OFF = 'off';
const ON = 'on';

const listeners = new Set<() => void>();
let current = true;

export const getHapticsOn = (): boolean => current;

function setCurrent(next: boolean) {
  if (next === current) return;
  current = next;
  listeners.forEach((fn) => fn());
}

export async function loadHapticsOn(): Promise<boolean> {
  try {
    setCurrent((await AsyncStorage.getItem(KEY)) !== OFF);
  } catch {
    // keep them on
  }
  return current;
}

export async function setHapticsOn(next: boolean): Promise<void> {
  const switchedOn = next && !current;
  setCurrent(next);
  // One tap when switching back on, so the user feels what they turned on.
  if (switchedOn) void ExpoHaptics.selectionAsync().catch(() => undefined);
  await AsyncStorage.setItem(KEY, next ? ON : OFF).catch(() => undefined);
}

export function selectionAsync(): Promise<void> {
  return current ? ExpoHaptics.selectionAsync() : Promise.resolve();
}

export function impactAsync(style?: ExpoHaptics.ImpactFeedbackStyle): Promise<void> {
  return current ? ExpoHaptics.impactAsync(style) : Promise.resolve();
}

export function notificationAsync(type?: ExpoHaptics.NotificationFeedbackType): Promise<void> {
  return current ? ExpoHaptics.notificationAsync(type) : Promise.resolve();
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useHapticsOn(): boolean {
  return useSyncExternalStore(subscribe, getHapticsOn, getHapticsOn);
}
