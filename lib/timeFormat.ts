/**
 * 12-hour or 24-hour clock, chosen in Settings. Defaults to the phone's own
 * setting until the person picks one. Read synchronously by the formatters in
 * lib/clock.ts; components that show times subscribe with useClockFormat().
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCalendars } from 'expo-localization';

export type ClockFormat = '12' | '24';

const KEY = 'namflix.clockFormat';
const listeners = new Set<() => void>();

function deviceDefault(): ClockFormat {
  try {
    return getCalendars()[0]?.uses24hourClock ? '24' : '12';
  } catch {
    return '12';
  }
}

let current: ClockFormat = deviceDefault();

export const getClockFormat = (): ClockFormat => current;

export async function loadClockFormat(): Promise<ClockFormat> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved === '12' || saved === '24') setCurrent(saved);
  } catch {
    // keep the device default
  }
  return current;
}

function setCurrent(next: ClockFormat) {
  if (next === current) return;
  current = next;
  listeners.forEach((fn) => fn());
}

export async function setClockFormat(next: ClockFormat): Promise<void> {
  setCurrent(next);
  await AsyncStorage.setItem(KEY, next).catch(() => undefined);
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Re-renders the caller when the clock format changes. */
export function useClockFormat(): ClockFormat {
  return useSyncExternalStore(subscribe, getClockFormat, getClockFormat);
}

/** Locale that makes the iOS time picker show this clock (spinner has no is24Hour). */
export const pickerLocale = (f: ClockFormat): string => (f === '24' ? 'en_GB' : 'en_US');
