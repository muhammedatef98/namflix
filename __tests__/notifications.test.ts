jest.mock('expo-notifications', () => ({}));

import {
  minutesBefore,
  bedtimeFromWindow,
  normalizeReminders,
  DEFAULT_REMINDERS,
} from '@/lib/notifications';

describe('minutesBefore', () => {
  test('subtracts within the same evening', () => {
    expect(minutesBefore({ hour: 23, minute: 0 }, 30)).toEqual({ hour: 22, minute: 30 });
  });

  test('wraps back past midnight', () => {
    expect(minutesBefore({ hour: 0, minute: 15 }, 45)).toEqual({ hour: 23, minute: 30 });
  });
});

describe('bedtimeFromWindow', () => {
  test('wake 7:00 with a 7.5 h window means bed at 23:30', () => {
    expect(bedtimeFromWindow(7, 0, 7.5)).toEqual({ hour: 23, minute: 30 });
  });
});

describe('normalizeReminders', () => {
  test('falls back to defaults for junk', () => {
    expect(normalizeReminders(null)).toEqual(DEFAULT_REMINDERS);
    expect(normalizeReminders('x')).toEqual(DEFAULT_REMINDERS);
  });

  test('carries an old wind-down reminder into the new shape', () => {
    const old = { bedtime: { enabled: true, hour: 22, minute: 30 }, morning: { enabled: false, hour: 8, minute: 0 } };
    const next = normalizeReminders(old);
    expect(next.winddown.enabled).toBe(true);
    expect(next.bedtime.enabled).toBe(false);
  });

  test('rejects a lead time that is not offered', () => {
    expect(normalizeReminders({ winddown: { enabled: true, leadMin: 999 } }).winddown.leadMin).toBe(30);
  });
});
