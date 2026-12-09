import { fadeMsFor, fadeStartMs, fadedVolume, minutesLeft } from '@/lib/sleepTimer';

describe('sleep timer', () => {
  test('longer timers get a longer fade, and it ends exactly at the timer', () => {
    expect(fadeMsFor(15)).toBe(60_000);
    expect(fadeMsFor(60)).toBe(240_000);
    expect(fadeStartMs(60) + fadeMsFor(60)).toBe(60 * 60_000);
  });

  test('fade goes from full to silent, eased', () => {
    expect(fadedVolume(0.8, 0, 1000)).toBeCloseTo(0.8);
    expect(fadedVolume(0.8, 500, 1000)).toBeCloseTo(0.2);
    expect(fadedVolume(0.8, 2000, 1000)).toBe(0);
  });

  test('minutes left rounds up and never goes negative', () => {
    expect(minutesLeft(10 * 60_000 + 1, 0)).toBe(11);
    expect(minutesLeft(0, 5000)).toBe(0);
  });
});
