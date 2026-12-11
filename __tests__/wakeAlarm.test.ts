import { isArmedSoon, nextRampStart, nextWakeAt, normalizeWake } from '@/lib/wakeAlarm';

describe('wake alarm', () => {
  const alarm = { enabled: true, hour: 7, minute: 0, rampMin: 10, soundId: 'birds-spring' };

  test('next wake is tomorrow once today’s time has passed', () => {
    expect(nextWakeAt(alarm, new Date(2026, 11, 10, 6, 0)).getDate()).toBe(10);
    expect(nextWakeAt(alarm, new Date(2026, 11, 10, 7, 0)).getDate()).toBe(11);
  });

  test('ramp starts rampMin before the alarm', () => {
    const r = nextRampStart(alarm, new Date(2026, 11, 9, 23, 0));
    expect([r.getDate(), r.getHours(), r.getMinutes()]).toEqual([10, 6, 50]);
  });

  test('armed only when enabled and within 16 hours', () => {
    expect(isArmedSoon(alarm, new Date(2026, 11, 9, 23, 0))).toBe(true);
    expect(isArmedSoon(alarm, new Date(2026, 11, 10, 8, 0))).toBe(false);
    expect(isArmedSoon({ ...alarm, enabled: false }, new Date(2026, 11, 9, 23, 0))).toBe(false);
  });

  test('normalize rejects junk', () => {
    expect(normalizeWake({ enabled: 'yes', hour: 99, rampMin: 7 })).toEqual({ enabled: false, hour: 7, minute: 0, rampMin: 10, soundId: 'birds-spring' });
  });
});
