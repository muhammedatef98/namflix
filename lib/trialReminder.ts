/**
 * Trial-end reminder — the promise the paywall timeline makes ("we'll remind
 * you before your trial ends") kept with a single local notification. Like the
 * bedtime reminders it is scheduled on-device only; nothing leaves the phone.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import type { FreeTrial } from '@/lib/purchases';
import { pick, type ArabicStyle, type Lang, type Localized } from '@/lib/i18n';
import { ensurePermission } from '@/lib/notifications';

export const TRIAL_REMINDER_ID = 'trial-ending';

const DAY_MS = 24 * 60 * 60 * 1000;
/** How long before the first charge the reminder fires. */
export const REMIND_DAYS_BEFORE = 2;

const UNIT_DAYS: Record<FreeTrial['unit'], number> = { day: 1, week: 7, month: 30, year: 365 };

export function trialLengthDays(trial: FreeTrial): number {
  return trial.count * UNIT_DAYS[trial.unit];
}

/**
 * When the reminder should fire for a trial starting at `start`: two days
 * before it converts, or halfway through for trials of two days or fewer.
 */
export function trialReminderDate(trial: FreeTrial, start: Date): Date {
  const days = trialLengthDays(trial);
  const lead = days > REMIND_DAYS_BEFORE ? REMIND_DAYS_BEFORE : days / 2;
  return new Date(start.getTime() + (days - lead) * DAY_MS);
}

type Store = 'ios' | 'android';

const L = (en: string, ar: string, eg: string): Localized => ({ en, ar, eg });

const TITLE = L(
  'Your free trial ends in 2 days',
  'تنتهي تجربتك المجانية بعد يومين',
  'التجربة المجانية هتخلص بعد يومين',
);
const BODY: Record<Store, Localized> = {
  ios: L(
    'Nothing to do if you’re staying. To cancel, open Settings › Apple ID › Subscriptions.',
    'لا شيء عليك إن أردت الاستمرار. وللإلغاء: الإعدادات ‹ حساب Apple ‹ الاشتراكات.',
    'لو هتكمل مش محتاج تعمل حاجة. ولو عايز تلغي: الإعدادات ‹ حساب Apple ‹ الاشتراكات.',
  ),
  android: L(
    'Nothing to do if you’re staying. To cancel, open Google Play › Payments & subscriptions › Subscriptions.',
    'لا شيء عليك إن أردت الاستمرار. وللإلغاء: جوجل بلاي ‹ المدفوعات والاشتراكات ‹ الاشتراكات.',
    'لو هتكمل مش محتاج تعمل حاجة. ولو عايز تلغي: جوجل بلاي ‹ المدفوعات والاشتراكات ‹ الاشتراكات.',
  ),
};

/** The reminder's words in the app's language and Arabic dialect. Pure. */
export function trialReminderCopy(lang: Lang, style: ArabicStyle, store: Store): { title: string; body: string } {
  return { title: pick(TITLE, lang, style), body: pick(BODY[store], lang, style) };
}

/** Where the scheduled fire time is kept, so a language change can re-word it. */
const FIRE_AT_KEY = 'namflix.trialReminderAt';

async function scheduleAt(date: Date, lang: Lang, style: ArabicStyle): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID).catch(() => undefined);
  await Notifications.scheduleNotificationAsync({
    identifier: TRIAL_REMINDER_ID,
    // Tapping it opens the store's subscriptions page (lib/notificationTap.ts).
    content: { ...trialReminderCopy(lang, style, Platform.OS === 'android' ? 'android' : 'ios'), data: { target: 'trial' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
}

/** Schedule (or replace) the trial-end reminder. Best-effort, never throws. */
export async function scheduleTrialReminder(
  trial: FreeTrial,
  lang: Lang,
  style: ArabicStyle = 'fusha',
  start = new Date(),
): Promise<void> {
  try {
    if (!(await ensurePermission())) return;
    const date = trialReminderDate(trial, start);
    if (date.getTime() <= Date.now()) return;
    await scheduleAt(date, lang, style);
    await AsyncStorage.setItem(FIRE_AT_KEY, String(date.getTime())).catch(() => undefined);
  } catch {
    // A missed reminder must never break the purchase flow.
  }
}

/**
 * Re-word a pending trial reminder after a language or dialect change, keeping
 * its time. Does nothing if none is pending (already fired, or cancelled).
 */
export async function rewordTrialReminder(lang: Lang, style: ArabicStyle): Promise<void> {
  try {
    const at = Number(await AsyncStorage.getItem(FIRE_AT_KEY));
    if (!Number.isFinite(at) || at <= Date.now()) return;
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    if (!pending.some((n) => n.identifier === TRIAL_REMINDER_ID)) return;
    await scheduleAt(new Date(at), lang, style);
  } catch {
    // Best-effort: the old wording is still a working reminder.
  }
}
