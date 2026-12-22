/**
 * Local sleep notifications, all scheduled on the device with expo-notifications
 * (DAILY triggers). No server, no push token.
 *
 * Three reminders, all tied to ONE bedtime — the one the person picked in the
 * first-run questions, in Settings, or that the sleep-window calculator worked
 * out (whichever was set last; see `hooks/useStoredBedtime.ts`):
 *
 *   - winddown: "bedtime is getting close", `leadMin` minutes before bedtime
 *   - bedtime:  a soft alert at bedtime itself
 *   - morning:  the morning check-in nudge, at its own time
 *
 * Permission is never asked on launch. It is asked only when the person turns a
 * reminder on (Settings, or the home-screen invitation shown after they have
 * used the app a few times).
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { pick, type ArabicStyle, type Lang, type Localized } from '@/lib/i18n';
import { loadBedtime, type Bedtime } from '@/lib/bedtime';
import { createSerialQueue } from '@/lib/serialQueue';

export interface ReminderSetting {
  enabled: boolean;
  hour: number; // 0..23, local time
  minute: number; // 0..59
}

export interface RemindersState {
  winddown: { enabled: boolean; leadMin: number };
  bedtime: { enabled: boolean };
  morning: ReminderSetting;
}

export const LEAD_OPTIONS = [15, 30, 45, 60] as const;
export const DEFAULT_BEDTIME: Bedtime = { hour: 23, minute: 0 };

export const DEFAULT_REMINDERS: RemindersState = {
  winddown: { enabled: false, leadMin: 30 },
  bedtime: { enabled: false },
  morning: { enabled: false, hour: 8, minute: 0 },
};

const STORAGE_KEY = 'namflix.reminders';
const CHANNEL_ID = 'sleep-reminders';
/** One-off notifications that a reminder reschedule must not wipe. */
const KEEP_IDS = new Set(['trial-ending', 'wake-alarm', 'weekly-summary']);

const L = (en: string, ar: string, eg?: string): Localized => ({ en, ar, eg });

/** Reschedules never overlap: each clears and re-creates, so the last call wins. */
const serial = createSerialQueue();

const CONTENT: Record<'winddown' | 'bedtime' | 'morning', { title: Localized; body: Localized }> = {
  winddown: {
    title: L('Bedtime is getting close', 'اقترب موعد نومك', 'ميعاد نومك قرب'),
    body: L(
      'Dim the lights and start slowing down. Namflix is ready when you are.',
      'خفف الإضاءة وابدأ بالتمهل. نامفلكس جاهز متى شئت.',
      'وطي النور وابدأ تهدى. نامفلكس جاهز معاك.',
    ),
  },
  bedtime: {
    title: L('It’s your bedtime', 'حان موعد نومك', 'ده ميعاد نومك'),
    body: L(
      'Phone down, lights off. If sleep is slow tonight, Namflix is here.',
      'ضع الهاتف جانبا وأطفئ الضوء. وإن تأخر النوم الليلة فنامفلكس هنا.',
      'سيب الموبايل واطفي النور. ولو النوم اتأخر الليلة، نامفلكس موجود.',
    ),
  },
  morning: {
    title: L('How did you sleep?', 'كيف كان نومك؟', 'نمت إزاي؟'),
    body: L(
      'One tap tells Namflix which tools are working for you.',
      'لمسة واحدة تخبر نامفلكس أي الأدوات تنفعك.',
      'لمسة واحدة بتعرف نامفلكس إيه الأدوات اللي نافعة معاك.',
    ),
  },
};

/** Clock time `leadMin` minutes before `bed`, wrapping past midnight. Pure. */
export function minutesBefore(bed: Bedtime, leadMin: number): Bedtime {
  const total = (((bed.hour * 60 + bed.minute - leadMin) % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

/** Bedtime implied by a sleep window: wake time minus the window length. Pure. */
export function bedtimeFromWindow(wakeHour: number, wakeMinute: number, windowHours: number): Bedtime {
  return minutesBefore({ hour: wakeHour, minute: wakeMinute }, Math.round(windowHours * 60));
}

/**
 * Foreground presentation. Set once at startup so a reminder that fires while
 * the app is open still shows a banner rather than being swallowed.
 */
export function initNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Accepts the current shape and the older {bedtime:{enabled,hour,minute}} one. */
export function normalizeReminders(raw: unknown): RemindersState {
  if (!raw || typeof raw !== 'object') return DEFAULT_REMINDERS;
  const r = raw as Record<string, Record<string, unknown> | undefined>;
  const legacyWinddown = typeof r.bedtime?.hour === 'number' ? r.bedtime.enabled === true : undefined;
  const lead = Number(r.winddown?.leadMin);
  return {
    winddown: {
      enabled: legacyWinddown ?? r.winddown?.enabled === true,
      leadMin: (LEAD_OPTIONS as readonly number[]).includes(lead) ? lead : DEFAULT_REMINDERS.winddown.leadMin,
    },
    bedtime: { enabled: legacyWinddown === undefined && r.bedtime?.enabled === true },
    morning: {
      enabled: r.morning?.enabled === true,
      hour: typeof r.morning?.hour === 'number' ? r.morning.hour : DEFAULT_REMINDERS.morning.hour,
      minute: typeof r.morning?.minute === 'number' ? r.morning.minute : DEFAULT_REMINDERS.morning.minute,
    },
  };
}

export async function loadReminders(): Promise<RemindersState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? normalizeReminders(JSON.parse(raw)) : DEFAULT_REMINDERS;
  } catch {
    return DEFAULT_REMINDERS;
  }
}

async function saveReminders(state: RemindersState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
}

export const anyReminderOn = (s: RemindersState): boolean =>
  s.winddown.enabled || s.bedtime.enabled || s.morning.enabled;

/** Ask for permission (idempotent). Returns true if notifications are allowed. */
export async function ensurePermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const next = await Notifications.requestPermissionsAsync();
    return next.granted;
  } catch {
    return false;
  }
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Sleep reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: null,
      enableVibrate: false,
    });
  } catch {
    // Channel setup is best-effort.
  }
}

async function clearDailyReminders(): Promise<void> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled
        .filter((n) => !KEEP_IDS.has(n.identifier))
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch {
    // nothing to cancel
  }
}

async function scheduleDaily(
  kind: keyof typeof CONTENT,
  at: Bedtime,
  lang: Lang,
  style: ArabicStyle,
): Promise<void> {
  const copy = CONTENT[kind];
  try {
    await Notifications.scheduleNotificationAsync({
      // `target` = what tapping it opens (lib/notificationTap.ts).
      content: { title: pick(copy.title, lang, style), body: pick(copy.body, lang, style), data: { target: kind } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: at.hour,
        minute: at.minute,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    // One failed schedule must not abort the others.
  }
}

/**
 * Re-create every daily reminder from `state`, the stored bedtime and the
 * active language. Returns what was persisted — with everything switched off if
 * notification permission was refused.
 */
export function applyReminders(
  state: RemindersState,
  lang: Lang,
  style: ArabicStyle = 'fusha',
): Promise<RemindersState> {
  return serial(() => applyNow(state, lang, style));
}

async function applyNow(state: RemindersState, lang: Lang, style: ArabicStyle): Promise<RemindersState> {
  let effective = state;
  if (anyReminderOn(state) && !(await ensurePermission())) {
    effective = {
      winddown: { ...state.winddown, enabled: false },
      bedtime: { enabled: false },
      morning: { ...state.morning, enabled: false },
    };
  }

  await ensureAndroidChannel();
  await clearDailyReminders();

  const bed = (await loadBedtime()) ?? DEFAULT_BEDTIME;
  if (effective.winddown.enabled) {
    await scheduleDaily('winddown', minutesBefore(bed, effective.winddown.leadMin), lang, style);
  }
  if (effective.bedtime.enabled) await scheduleDaily('bedtime', bed, lang, style);
  if (effective.morning.enabled) await scheduleDaily('morning', effective.morning, lang, style);

  await saveReminders(effective);
  return effective;
}

/**
 * Reschedule from what is stored, without asking for permission — used when
 * the bedtime or the language changes. Does nothing if every reminder is off.
 */
export async function rescheduleReminders(lang: Lang, style: ArabicStyle = 'fusha'): Promise<void> {
  const state = await loadReminders();
  if (!anyReminderOn(state)) return;
  const permission = await Notifications.getPermissionsAsync().catch(() => null);
  if (!permission?.granted) return;
  await applyReminders(state, lang, style);
}

/** Two-digit zero-padded clock label, e.g. 22:05. */
export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
