/**
 * On-device error log. A privacy-respecting alternative to a crash-reporting
 * SaaS: when a screen throws, the ErrorBoundary records a short entry here so
 * the user (and support, if they choose to copy it) can see what went wrong.
 * Nothing is uploaded — this never leaves the phone.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'namflix.errorLog';
const MAX_ENTRIES = 20;

export interface ErrorEntry {
  at: string; // ISO timestamp
  message: string;
  stack?: string;
}

export async function logError(error: unknown): Promise<void> {
  try {
    const entry: ErrorEntry = {
      at: new Date().toISOString(),
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack?.slice(0, 2000) : undefined,
    };
    const existing = await getErrors();
    const next = [entry, ...existing].slice(0, MAX_ENTRIES);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Logging must never throw on top of the original error.
  }
}

export async function getErrors(): Promise<ErrorEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ErrorEntry[]) : [];
  } catch {
    return [];
  }
}

export async function clearErrors(): Promise<void> {
  await AsyncStorage.removeItem(KEY).catch(() => undefined);
}
