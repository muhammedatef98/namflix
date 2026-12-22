/**
 * The home screen's "Your week" card, delivered as a local notification every
 * Friday at 10:00 — for people who don't open the app that day. Same numbers
 * and the same words as the card (lib/weeklySummary.ts), in the app's language
 * and Arabic dialect. Sent only when the card itself would show (two or more
 * answered nights); otherwise nothing is scheduled.
 *
 * Content is fixed when scheduled, so it is re-written whenever the person
 * leaves the app and whenever the language changes (see app/_layout.tsx).
 * Never asks for permission on its own: it only schedules once notifications
 * are already allowed, and has its own switch in Settings.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { translate, type ArabicStyle, type Lang, type StringKey } from '@/lib/i18n';
import { arNum } from '@/lib/clock';
import { loadDiary } from '@/lib/sleepDiary';
import { allNights } from '@/lib/nightTracking';
import { MIN_TRACKED_TO_SHOW, weekSummary, type WeekSummary } from '@/lib/weeklySummary';
import { createSerialQueue } from '@/lib/serialQueue';

export const WEEKLY_NOTICE_ID = 'weekly-summary';

const FRIDAY = 5;
const NOTICE_HOUR = 10;
const DAYS_IN_WEEK = 7;
const ENABLED_KEY = 'namflix.weeklyNotice';

/** The next Friday 10:00 strictly after `now`. Pure. */
export function nextWeeklyNoticeAt(now: Date): Date {
  const at = new Date(now);
  at.setHours(NOTICE_HOUR, 0, 0, 0);
  at.setDate(at.getDate() + ((FRIDAY - at.getDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK));
  if (at.getTime() <= now.getTime()) at.setDate(at.getDate() + DAYS_IN_WEEK);
  return at;
}

/** The notification's words, or null when the week is too thin to report. Pure. */
export function weeklyNoticeCopy(
  week: WeekSummary,
  lang: Lang,
  style: ArabicStyle,
): { title: string; body: string } | null {
  if (week.tracked < MIN_TRACKED_TO_SHOW) return null;
  const num = (n: number) => (lang === 'ar' ? arNum(String(n)) : String(n));
  const fill = (key: StringKey) =>
    translate(key, lang, style)
      .replace('{n}', num(week.good))
      .replace('{t}', num(week.tracked))
      .replace('{p}', num(week.prevGood));
  const compare: StringKey | null =
    week.prevTracked === 0
      ? null
      : week.good > week.prevGood
        ? 'weekBetter'
        : week.good === week.prevGood
          ? 'weekSame'
          : 'weekLower';
  const lead = `${num(week.good)} ${fill('weekGood')}.`;
  return {
    title: translate('weekNoticeTitle', lang, style),
    body: compare ? `${lead} ${fill(compare)}` : lead,
  };
}

export async function isWeeklyNoticeOn(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ENABLED_KEY)) !== 'off';
  } catch {
    return true;
  }
}

export async function setWeeklyNoticeOn(on: boolean): Promise<void> {
  await AsyncStorage.setItem(ENABLED_KEY, on ? 'on' : 'off').catch(() => undefined);
}

const serial = createSerialQueue();

async function scheduleNow(lang: Lang, style: ArabicStyle, now: Date): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(WEEKLY_NOTICE_ID).catch(() => undefined);
  if (!(await isWeeklyNoticeOn())) return;
  const permission = await Notifications.getPermissionsAsync().catch(() => null);
  if (!permission?.granted) return;

  const at = nextWeeklyNoticeAt(now);
  const [entries, nights] = await Promise.all([loadDiary(), allNights()]);
  // Count the week that ends at the moment it is read, not today.
  const copy = weeklyNoticeCopy(weekSummary(entries, nights, at), lang, style);
  if (!copy) return;
  await Notifications.scheduleNotificationAsync({
    identifier: WEEKLY_NOTICE_ID,
    content: { ...copy, data: { target: 'diary' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
  });
}

/**
 * (Re)write next Friday's summary from what is logged now. Best-effort and
 * never throws; runs one at a time so overlapping calls can't double it.
 */
export function scheduleWeeklyNotice(lang: Lang, style: ArabicStyle, now: Date = new Date()): Promise<void> {
  return serial(() => scheduleNow(lang, style, now).catch(() => undefined));
}
