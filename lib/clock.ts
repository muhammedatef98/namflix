import { arabicDigits } from '@/lib/i18n';
import { getClockFormat } from '@/lib/timeFormat';

const MINUTES_PER_DAY = 1440;

/** Western digits inside a string → Arabic-Indic. */
export function arNum(s: string): string {
  return s.replace(/[0-9]/g, (d) => arabicDigits(Number(d)));
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Minute-of-day → "11:30 PM" / "11:30 م", or "23:30" on a 24-hour clock. Wraps across midnight. */
export function formatClock(totalMinutes: number, ar: boolean): string {
  const mins = ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  if (getClockFormat() === '24') {
    const raw = `${pad(h24)}:${pad(m)}`;
    return ar ? arNum(raw) : raw;
  }
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const suffix = ar ? (h24 < 12 ? 'ص' : 'م') : h24 < 12 ? 'AM' : 'PM';
  const raw = `${h12}:${String(m).padStart(2, '0')}`;
  return `${ar ? arNum(raw) : raw} ${suffix}`;
}

/** Whole hour → "11 PM" / "11 م" (chip labels), or "23:00" on a 24-hour clock. */
export function formatHour(hour24: number, ar: boolean): string {
  if (getClockFormat() === '24') {
    const raw = `${pad(hour24)}:00`;
    return ar ? arNum(raw) : raw;
  }
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const suffix = ar ? (hour24 < 12 ? 'ص' : 'م') : hour24 < 12 ? 'AM' : 'PM';
  return `${ar ? arNum(String(h12)) : h12} ${suffix}`;
}

/** "7h 20m" / "7 س 20 د" for a duration in minutes; whole hours drop the "0m". */
export function formatDuration(minutes: number, ar: boolean): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hours = ar ? `${h} س` : `${h}h`;
  const raw = m === 0 ? hours : ar ? `${hours} ${m} د` : `${hours} ${m}m`;
  return ar ? arNum(raw) : raw;
}
