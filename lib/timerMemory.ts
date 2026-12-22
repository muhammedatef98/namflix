/**
 * The sleep timer the user picked last, so tomorrow night's sound fades out
 * on its own even if they forget to set it. Turning the timer off is
 * remembered too: someone who wants sound all night keeps getting that.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TIMER_OPTIONS } from '@/lib/sleepTimer';

const KEY = 'namflix.lastTimer';
const OFF = 'off';

let current: number | null = null;

function toOption(min: number | null): number | null {
  return min !== null && (TIMER_OPTIONS as readonly number[]).includes(min) ? min : null;
}

export const getRememberedTimer = (): number | null => current;

export async function loadRememberedTimer(): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    current = raw === null || raw === OFF ? null : toOption(Number(raw));
  } catch {
    current = null;
  }
  return current;
}

export async function rememberTimer(min: number | null): Promise<void> {
  current = toOption(min);
  await AsyncStorage.setItem(KEY, current === null ? OFF : String(current)).catch(() => undefined);
}
