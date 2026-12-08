/**
 * The home screen's "right now" card. It shows one step that fits the time of
 * day: the sleep diary in the morning while last night is still fresh in
 * memory, the caffeine cutoff in the afternoon, and the wind-down routine in
 * the evening. At night the home screen is already reduced to sleep tools, so
 * this card shows nothing.
 */
import type { StringKey } from '@/lib/i18n';
import { NIGHT_START_HOUR, NIGHT_END_HOUR } from '@/lib/nightTips';

export type DayPhase = 'morning' | 'afternoon' | 'evening' | 'night';

const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 18;

export function dayPhase(now: Date = new Date()): DayPhase {
  const h = now.getHours();
  if (h >= NIGHT_START_HOUR || h < NIGHT_END_HOUR) return 'night';
  if (h < AFTERNOON_START_HOUR) return 'morning';
  if (h < EVENING_START_HOUR) return 'afternoon';
  return 'evening';
}

export interface Suggestion {
  route: string;
  kicker: StringKey;
  title: StringKey;
  sub: StringKey;
}

export function suggestionFor(phase: DayPhase, loggedLastNight: boolean): Suggestion | null {
  switch (phase) {
    case 'morning':
      return loggedLastNight
        ? null
        : { route: '/diary', kicker: 'nowMorning', title: 'nowDiaryTitle', sub: 'nowDiarySub' };
    case 'afternoon':
      return { route: '/caffeine', kicker: 'nowAfternoon', title: 'nowCaffeineTitle', sub: 'nowCaffeineSub' };
    case 'evening':
      return { route: '/winddown', kicker: 'nowEvening', title: 'nowWinddownTitle', sub: 'nowWinddownSub' };
    default:
      return null;
  }
}
