import { dayPhase, suggestionFor } from '@/lib/dayPhase';
import { hasLoggedLastNight, type DiaryEntry } from '@/lib/sleepDiary';
import { nightKey } from '@/lib/nightTracking';

const at = (h: number, m = 0) => new Date(2026, 11, 8, h, m);

describe('dayPhase', () => {
  it('splits the day into morning, afternoon, evening and night', () => {
    expect(dayPhase(at(5))).toBe('morning');
    expect(dayPhase(at(11, 59))).toBe('morning');
    expect(dayPhase(at(12))).toBe('afternoon');
    expect(dayPhase(at(17, 59))).toBe('afternoon');
    expect(dayPhase(at(18))).toBe('evening');
    expect(dayPhase(at(20, 59))).toBe('evening');
    expect(dayPhase(at(21))).toBe('night');
    expect(dayPhase(at(2))).toBe('night');
  });
});

describe('suggestionFor', () => {
  it('asks for the diary in the morning until last night is logged', () => {
    expect(suggestionFor('morning', false)?.route).toBe('/diary');
    expect(suggestionFor('morning', true)).toBeNull();
  });

  it('points to caffeine in the afternoon and wind-down in the evening', () => {
    expect(suggestionFor('afternoon', false)?.route).toBe('/caffeine');
    expect(suggestionFor('evening', false)?.route).toBe('/winddown');
  });

  it('stays quiet at night, where the home screen is already compact', () => {
    expect(suggestionFor('night', false)).toBeNull();
  });
});

describe('hasLoggedLastNight', () => {
  const now = at(8);
  const lastNight = nightKey(new Date(now.getTime() - 12 * 60 * 60 * 1000));
  const entry = (night: string): DiaryEntry => ({ night, se: 90, tib: 480, tst: 432 });

  it('is true only when the newest entry is for the night just ended', () => {
    expect(hasLoggedLastNight([entry(lastNight)], now)).toBe(true);
    expect(hasLoggedLastNight([entry('2020-01-01')], now)).toBe(false);
    expect(hasLoggedLastNight([], now)).toBe(false);
  });
});
