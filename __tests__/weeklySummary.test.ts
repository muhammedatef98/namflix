import { weekSummary } from '@/lib/weeklySummary';
import type { DiaryEntry } from '@/lib/sleepDiary';
import type { NightRecord } from '@/lib/nightTracking';

const NOW = new Date(2026, 11, 10, 9, 0); // last night = 2026-12-09

describe('weekSummary', () => {
  test('counts good nights this week and last, diary feeling first', () => {
    const entries: DiaryEntry[] = [
      { night: '2026-12-09', se: 70, feel: 'rested' }, // good by feeling despite low SE
      { night: '2026-12-08', se: 90 }, // good by efficiency
      { night: '2026-12-07', se: 60, feel: 'drained' }, // not good
      { night: '2026-12-01', se: 88 }, // last week, good
    ];
    const nights: NightRecord[] = [
      { night: '2026-12-06', tools: ['breathe'], rating: 'easy' }, // good by check-in
      { night: '2026-12-05', tools: ['sound'] }, // no answer
    ];
    expect(weekSummary(entries, nights, NOW)).toEqual({ good: 3, tracked: 4, prevGood: 1, prevTracked: 1 });
  });

  test('nothing logged gives zeros', () => {
    expect(weekSummary([], [], NOW)).toEqual({ good: 0, tracked: 0, prevGood: 0, prevTracked: 0 });
  });
});
