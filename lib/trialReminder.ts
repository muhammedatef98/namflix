/**
 * Trial-end reminder — the promise the paywall timeline makes ("we'll remind
 * you before your trial ends") kept with a single local notification. Like the
 * bedtime reminders it is scheduled on-device only; nothing leaves the phone.
 */

import * as Notifications from 'expo-notifications';
import type { FreeTrial } from '@/lib/purchases';
import type { Lang } from '@/lib/i18n';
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

const COPY: Record<Lang, { title: string; body: string }> = {
  en: {
    title: 'Your free trial ends in 2 days',
    body: 'Nothing to do if you’re staying. To cancel, open Settings › Apple ID › Subscriptions.',
  },
  ar: {
    title: 'تنتهي تجربتك المجانية بعد يومين',
    body: 'لا شيء عليك إن أردت الاستمرار. وللإلغاء: الإعدادات ‹ حساب Apple ‹ الاشتراكات.',
  },
};

/** Schedule (or replace) the trial-end reminder. Best-effort, never throws. */
export async function scheduleTrialReminder(trial: FreeTrial, lang: Lang, start = new Date()): Promise<void> {
  try {
    if (!(await ensurePermission())) return;
    await Notifications.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID).catch(() => undefined);
    const date = trialReminderDate(trial, start);
    if (date.getTime() <= Date.now()) return;
    await Notifications.scheduleNotificationAsync({
      identifier: TRIAL_REMINDER_ID,
      content: COPY[lang],
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
    });
  } catch {
    // A missed reminder must never break the purchase flow.
  }
}
