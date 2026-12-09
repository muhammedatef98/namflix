/**
 * Daily rotation: anything shown as "today's" tip or pick comes from here, so
 * it changes once a day and stays the same all day (and all night — before
 * 5 a.m. still counts as the previous evening).
 */
export const DAY_ROLLOVER_HOUR = 5;

/** Days since the epoch for the local "evening" that `now` belongs to. */
export function eveningDay(now: Date = new Date()): number {
  const d = new Date(now);
  if (d.getHours() < DAY_ROLLOVER_HOUR) d.setDate(d.getDate() - 1);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

/**
 * Index into a list of `length` for today. `salt` lets two lists of the same
 * length rotate out of step, so the home tip and the method of the day don't
 * always land on the same position.
 */
export function dailyIndex(length: number, now: Date = new Date(), salt = 0): number {
  if (length <= 0) return 0;
  return (((eveningDay(now) + salt) % length) + length) % length;
}

export function pickDaily<T>(items: readonly T[], now: Date = new Date(), salt = 0): T {
  return items[dailyIndex(items.length, now, salt)];
}
