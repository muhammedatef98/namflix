/**
 * In-app text size (on top of the phone's own Dynamic Type). Applied by
 * components/AppText, which every screen uses instead of react-native's Text.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TEXT_SCALES = [0.9, 1, 1.15, 1.3] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

const KEY = 'namflix.textScale';
const listeners = new Set<() => void>();
let current: TextScale = 1;

export const getTextScale = (): TextScale => current;

const isScale = (v: number): v is TextScale => (TEXT_SCALES as readonly number[]).includes(v);

export async function loadTextScale(): Promise<TextScale> {
  try {
    const saved = Number(await AsyncStorage.getItem(KEY));
    if (isScale(saved)) setCurrent(saved);
  } catch {
    // keep the default size
  }
  return current;
}

function setCurrent(next: TextScale) {
  if (next === current) return;
  current = next;
  listeners.forEach((fn) => fn());
}

export async function setTextScale(next: TextScale): Promise<void> {
  setCurrent(next);
  await AsyncStorage.setItem(KEY, String(next)).catch(() => undefined);
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useTextScale(): TextScale {
  return useSyncExternalStore(subscribe, getTextScale, getTextScale);
}
