import { dailyIndex, pickDaily, eveningDay } from '@/lib/daily';

describe('daily rotation', () => {
  test('same pick all evening and into the small hours', () => {
    const list = ['a', 'b', 'c', 'd', 'e'];
    const evening = pickDaily(list, new Date(2026, 11, 10, 21, 0));
    expect(pickDaily(list, new Date(2026, 11, 10, 23, 59))).toBe(evening);
    expect(pickDaily(list, new Date(2026, 11, 11, 3, 0))).toBe(evening);
  });

  test('moves on the next day', () => {
    expect(eveningDay(new Date(2026, 11, 11, 9, 0))).toBe(eveningDay(new Date(2026, 11, 10, 9, 0)) + 1);
    const list = ['a', 'b', 'c'];
    expect(pickDaily(list, new Date(2026, 11, 11, 9, 0))).not.toBe(pickDaily(list, new Date(2026, 11, 10, 9, 0)));
  });

  test('salt shifts lists out of step and stays in range', () => {
    const d = new Date(2026, 11, 10, 12);
    expect(dailyIndex(7, d, 1)).toBe((dailyIndex(7, d) + 1) % 7);
    expect(dailyIndex(0, d)).toBe(0);
  });
});
