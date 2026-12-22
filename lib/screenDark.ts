/**
 * Whether the player's "screen off" (all-black) view is showing. The warm
 * veil drawn over the whole app reads this and steps aside, so the dark
 * screen is truly black rather than a faint glowing brown.
 */
import { useSyncExternalStore } from 'react';

let current = false;
const listeners = new Set<() => void>();

export const isScreenDark = (): boolean => current;

export function setScreenDark(next: boolean): void {
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l());
}

export function subscribeScreenDark(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useScreenDark(): boolean {
  return useSyncExternalStore(subscribeScreenDark, isScreenDark, isScreenDark);
}
