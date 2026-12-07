/**
 * Local sleep notifications — bedtime wind-down reminder and a morning
 * check-in nudge that feeds the Insights map.
 *
 * Everything is scheduled on-device with expo-notifications (DAILY triggers).
 * Nothing is sent to a server, no push token is ever requested, and the two
 * settings (enabled + time) live in AsyncStorage — consistent with the
 * "no tracking, nothing leaves the phone" privacy policy.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import type { Lang } from '@/lib/i18n';

export type ReminderKind = 'bedtime' | 'morning';

export interface ReminderSetting {
  enabled: boolean;
  hour: number; // 0..23, local time
  minute: number; // 0..59
}

const STORAGE_KEY = 'namflix.reminders';
// Stable identifiers so a reschedule replaces the previous one instead of
// stacking duplicates.
const CHANNEL_ID = 'sleep-reminders';

export const DEFAULT_REMINDERS: Record<ReminderKind, ReminderSetting> = {
  bedtime: { enabled: false, hour: 22, minute: 30 },
  morning: { enabled: false, hour: 8, minute: 0 },
};

type RemindersState = Record<ReminderKind, ReminderSetting>;

const CONTENT: Record<ReminderKind, Record<Lang, { title: string; body: string }>> = {
  bedtime: {
    en: {
      title: 'Time to wind down',
      body: 'Dim the lights and let Namflix ease you toward sleep.',
    },
    ar: {
      title: 'حان وقت التهدئة',
      body: 'خفّت الأضواء ودع نامفلكس يُيسّر دخولك في النوم.',
    },
  },
  morning: {
    en: {
      title: 'How did you sleep?',
      body: 'One tap tells Namflix which tools are working for you.',
    },
    ar: {
      title: 'كيف كان نومك؟',
      body: 'لمسة واحدة تُخبر نامفلكس أيّ الأدوات تنفعك.',
    },
  },
};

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

export async function loadReminders(): Promise<RemindersState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REMINDERS };
    const parsed = JSON.parse(raw) as Partial<RemindersState>;
    return {
      bedtime: { ...DEFAULT_REMINDERS.bedtime, ...parsed.bedtime },
      morning: { ...DEFAULT_REMINDERS.morning, ...parsed.morning },
    };
  } catch {
    return { ...DEFAULT_REMINDERS };
  }
}

async function saveReminders(state: RemindersState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
}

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

/**
 * Re-create every scheduled reminder from the given state and the active
 * language. Clears ours first so times/copy never stack. Returns the state
 * that was persisted (with `enabled` forced false if permission is denied).
 */
export async function applyReminders(
  state: RemindersState,
  lang: Lang,
): Promise<RemindersState> {
  const anyEnabled = state.bedtime.enabled || state.morning.enabled;
  let effective = state;

  if (anyEnabled) {
    const ok = await ensurePermission();
    if (!ok) {
      effective = {
        bedtime: { ...state.bedtime, enabled: false },
        morning: { ...state.morning, enabled: false },
      };
    }
  }

  await ensureAndroidChannel();
  // Clear the daily reminders only — a one-off such as the trial-end reminder
  // ('trial-ending') must survive a reminder-time change.
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled
        .filter((n) => n.identifier !== 'trial-ending')
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch {
    // ignore — nothing to cancel
  }

  for (const kind of ['bedtime', 'morning'] as ReminderKind[]) {
    const setting = effective[kind];
    if (!setting.enabled) continue;
    const copy = CONTENT[kind][lang];
    try {
      await Notifications.scheduleNotificationAsync({
        content: { title: copy.title, body: copy.body },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: setting.hour,
          minute: setting.minute,
          channelId: CHANNEL_ID,
        },
      });
    } catch {
      // A single failed schedule shouldn't abort the other reminder.
    }
  }

  await saveReminders(effective);
  return effective;
}

/** Convenience: update one reminder and reschedule everything. */
export async function setReminder(
  current: RemindersState,
  kind: ReminderKind,
  patch: Partial<ReminderSetting>,
  lang: Lang,
): Promise<RemindersState> {
  const next: RemindersState = {
    ...current,
    [kind]: { ...current[kind], ...patch },
  };
  return applyReminders(next, lang);
}

/** Two-digit zero-padded clock label, e.g. 22:05. */
export function formatTime(hour: number, minute: number): string {
  const h = String(hour).padStart(2, '0');
  const m = String(minute).padStart(2, '0');
  return `${h}:${m}`;
}
