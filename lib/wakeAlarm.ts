/**
 * Gentle wake-up.
 *
 * Two layers, because phones don't let ordinary apps ring like the Clock app:
 *  1. If Namflix is still playing overnight, a soft wake sound fades in over
 *     `rampMin` minutes ending at the chosen time (WakeAlarmRunner).
 *  2. A daily notification at the chosen time with a soft original chime
 *     (assets/sounds/wake_chime.wav) — the backup when the app isn't running.
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { pick, type ArabicStyle, type Lang, type Localized } from '@/lib/i18n';

export interface WakeAlarm {
  enabled: boolean;
  hour: number;
  minute: number;
  rampMin: number;
  /** Which soft sound fades in (one of WAKE_SOUND_IDS). */
  soundId: string;
}

export const RAMP_OPTIONS = [5, 10, 15] as const;
export const WAKE_TRACK_ID = 'birds-spring';
/** Gentle sounds offered for waking up; the first is the default. */
export const WAKE_SOUND_IDS = ['birds-spring', 'rain-birds', 'brook-real', 'waves-real', 'fountain', 'crickets-pine'] as const;
export const DEFAULT_WAKE: WakeAlarm = { enabled: false, hour: 7, minute: 0, rampMin: 10, soundId: WAKE_TRACK_ID };
export const WAKE_NOTIFICATION_ID = 'wake-alarm';
export const WAKE_SOUND_FILE = 'wake_chime.wav';

const KEY = 'namflix.wakeAlarm';
const CHANNEL_ID = 'wake-alarm';

let cached: WakeAlarm = DEFAULT_WAKE;
const listeners = new Set<(a: WakeAlarm) => void>();

/** Last known state, synchronously (for the sleep timer's keep-alive check). */
export const currentWakeAlarm = (): WakeAlarm => cached;

export function onWakeAlarmChange(fn: (a: WakeAlarm) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function normalizeWake(raw: unknown): WakeAlarm {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<WakeAlarm>;
  const int = (v: unknown, lo: number, hi: number, d: number) =>
    typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : d;
  return {
    enabled: r.enabled === true,
    hour: int(r.hour, 0, 23, DEFAULT_WAKE.hour),
    minute: int(r.minute, 0, 59, DEFAULT_WAKE.minute),
    rampMin: (RAMP_OPTIONS as readonly number[]).includes(r.rampMin as number) ? (r.rampMin as number) : DEFAULT_WAKE.rampMin,
    soundId: (WAKE_SOUND_IDS as readonly string[]).includes(r.soundId as string) ? (r.soundId as string) : DEFAULT_WAKE.soundId,
  };
}

export async function loadWakeAlarm(): Promise<WakeAlarm> {
  try {
    cached = normalizeWake(JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null'));
  } catch {
    cached = DEFAULT_WAKE;
  }
  return cached;
}

/** The next moment the alarm time occurs after `now`. */
export function nextWakeAt(alarm: Pick<WakeAlarm, 'hour' | 'minute'>, now: Date = new Date()): Date {
  const d = new Date(now);
  d.setHours(alarm.hour, alarm.minute, 0, 0);
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
  return d;
}

/** When the fade-in should start for the next alarm. */
export function nextRampStart(alarm: WakeAlarm, now: Date = new Date()): Date {
  return new Date(nextWakeAt(alarm, now).getTime() - alarm.rampMin * 60_000);
}

/** Armed = enabled and the next alarm is within the coming 16 hours. */
export function isArmedSoon(alarm: WakeAlarm, now: Date = new Date()): boolean {
  return alarm.enabled && nextWakeAt(alarm, now).getTime() - now.getTime() <= 16 * 3_600_000;
}

const COPY: { title: Localized; body: Localized } = {
  title: { en: 'Good morning', ar: 'صباح الخير', eg: 'صباح الخير' },
  body: {
    en: 'Take a slow breath and open your eyes. Log last night when you’re ready.',
    ar: 'خذ نفسا بطيئا وافتح عينيك. سجل ليلتك حين تكون مستعدا.',
    eg: 'خد نفس هادي وافتح عينك. سجل ليلتك لما تكون جاهز.',
  },
};

async function scheduleBackup(alarm: WakeAlarm, lang: Lang, style: ArabicStyle): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(WAKE_NOTIFICATION_ID).catch(() => undefined);
  if (!alarm.enabled) return;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Gentle wake-up',
      importance: Notifications.AndroidImportance.HIGH,
      sound: WAKE_SOUND_FILE,
      enableVibrate: false,
    }).catch(() => undefined);
  }
  await Notifications.scheduleNotificationAsync({
    identifier: WAKE_NOTIFICATION_ID,
    content: {
      title: pick(COPY.title, lang, style),
      body: pick(COPY.body, lang, style),
      sound: WAKE_SOUND_FILE,
      data: { target: 'diary' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: alarm.hour,
      minute: alarm.minute,
      channelId: CHANNEL_ID,
    },
  }).catch(() => undefined);
}

/**
 * Re-word the morning notification after a language or dialect change,
 * keeping its time. Does nothing when the alarm is off.
 */
export async function rewordWakeAlarm(lang: Lang, style: ArabicStyle): Promise<void> {
  const alarm = await loadWakeAlarm();
  if (!alarm.enabled) return;
  const permission = await Notifications.getPermissionsAsync().catch(() => null);
  if (!permission?.granted) return;
  await scheduleBackup(alarm, lang, style).catch(() => undefined);
}

/** Persist, notify listeners, and (re)schedule the backup notification. */
export async function saveWakeAlarm(alarm: WakeAlarm, lang: Lang, style: ArabicStyle = 'fusha'): Promise<WakeAlarm> {
  cached = normalizeWake(alarm);
  await AsyncStorage.setItem(KEY, JSON.stringify(cached)).catch(() => undefined);
  listeners.forEach((fn) => fn(cached));
  await scheduleBackup(cached, lang, style);
  return cached;
}
