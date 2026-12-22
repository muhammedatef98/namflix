/**
 * Whether shooting stars streak across the starry backgrounds. On by default;
 * some people find any movement at bedtime distracting. The still stars stay
 * either way. Read by components/StarField, changed in Settings.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'namflix.meteors';
const OFF = 'off';
const ON = 'on';

const listeners = new Set<() => void>();
let current = true;

export const getMeteorsOn = (): boolean => current;

function setCurrent(next: boolean) {
  if (next === current) return;
  current = next;
  listeners.forEach((fn) => fn());
}

export async function loadMeteorsOn(): Promise<boolean> {
  try {
    setCurrent((await AsyncStorage.getItem(KEY)) !== OFF);
  } catch {
    // keep them on
  }
  return current;
}

export async function setMeteorsOn(next: boolean): Promise<void> {
  setCurrent(next);
  await AsyncStorage.setItem(KEY, next ? ON : OFF).catch(() => undefined);
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useMeteorsOn(): boolean {
  return useSyncExternalStore(subscribe, getMeteorsOn, getMeteorsOn);
}
