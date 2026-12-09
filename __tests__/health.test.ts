import { diarySleepInterval } from '@/lib/health';

const hm = (d: Date) => [d.getDate(), d.getHours(), d.getMinutes()];

describe('diarySleepInterval', () => {
  test('bed 23:00, 20 min to fall asleep, wake 07:00', () => {
    const r = diarySleepInterval('2026-12-09', 23 * 60, 7 * 60, 20)!;
    expect(hm(r.start)).toEqual([9, 23, 20]);
    expect(hm(r.end)).toEqual([10, 7, 0]);
  });

  test('bedtime after midnight belongs to the next calendar day', () => {
    const r = diarySleepInterval('2026-12-09', 30, 8 * 60, 15)!;
    expect(hm(r.start)).toEqual([10, 0, 45]);
    expect(hm(r.end)).toEqual([10, 8, 0]);
  });

  test('rejects nonsense input', () => {
    expect(diarySleepInterval('bad', 0, 0, 0)).toBeNull();
    expect(diarySleepInterval('2026-12-09', 23 * 60, 23 * 60, 10)).toBeNull();
  });
});
