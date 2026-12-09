import AsyncStorage from '@react-native-async-storage/async-storage';

// Only the pure timing helpers are under test; keep the native module out.
jest.mock('expo-notifications', () => ({}));

import {
  recommendPlan,
  saveProfile,
  loadProfile,
  QUESTIONS,
  PROFILE_KEY,
  type SleepProfile,
} from '@/lib/onboarding';
import { trialLengthDays, trialReminderDate } from '@/lib/trialReminder';
import { tipForNight, isNightTime, NIGHT_TIPS } from '@/lib/nightTips';

const routes = (p: SleepProfile) => recommendPlan(p).map((i) => i.route);

describe('recommendPlan', () => {
  it('sends a racing mind to the cognitive shuffle first', () => {
    expect(routes({ reason: 'racing', sound: 'rain' })).toEqual(['/shuffle', '/worry', '/player/rain-soft']);
  });

  it('sends night waking to Night Rescue first', () => {
    expect(routes({ reason: 'waking' })[0]).toBe('/rescue');
  });

  it('sends trouble falling asleep to the CBT-I program first', () => {
    expect(routes({ reason: 'onset' })[0]).toBe('/program');
  });

  it('sends noise straight to the preferred sound', () => {
    expect(routes({ reason: 'noise', sound: 'fan' })[0]).toBe('/player/fan-turn');
  });

  it('leaves sounds out for someone who wants silence', () => {
    expect(routes({ reason: 'racing', sound: 'silence' }).some((r) => r.startsWith('/player/'))).toBe(false);
  });

  it('still returns a plan when every question was skipped', () => {
    expect(routes({})).toHaveLength(3);
  });

  it('returns three distinct tools for every combination of answers', () => {
    for (const r of QUESTIONS[0].options)
      for (const b of QUESTIONS[1].options)
        for (const so of QUESTIONS[2].options) {
          const out = routes({ reason: r.id, bedtime: b.id, sound: so.id });
          expect(out).toHaveLength(3);
          expect(new Set(out).size).toBe(3);
        }
  });
});

describe('profile storage', () => {
  beforeEach(() => AsyncStorage.clear());

  it('round-trips a saved profile', async () => {
    const p: SleepProfile = { reason: 'waking', bedtime: 'to24', sound: 'ocean' };
    await saveProfile(p);
    expect(await loadProfile()).toEqual(p);
  });

  it('keeps a partly answered profile', async () => {
    await saveProfile({ sound: 'noise' });
    expect(await loadProfile()).toEqual({ sound: 'noise' });
  });

  it('drops unknown values and returns null for nothing usable', async () => {
    expect(await loadProfile()).toBeNull();
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify({ reason: 'aliens' }));
    expect(await loadProfile()).toBeNull();
  });
});

describe('trial reminder timing', () => {
  const start = new Date(2026, 0, 1, 22, 0);

  it('fires two days before a one-week trial converts', () => {
    expect(trialLengthDays({ count: 1, unit: 'week' })).toBe(7);
    expect(trialReminderDate({ count: 1, unit: 'week' }, start)).toEqual(new Date(2026, 0, 6, 22, 0));
  });

  it('fires halfway through a very short trial', () => {
    expect(trialReminderDate({ count: 2, unit: 'day' }, start)).toEqual(new Date(2026, 0, 2, 22, 0));
  });
});

describe('tip of the night', () => {
  it('keeps the same tip from evening through the small hours', () => {
    expect(tipForNight(new Date(2026, 2, 10, 23, 0))).toBe(tipForNight(new Date(2026, 2, 11, 2, 0)));
  });

  it('changes from one night to the next', () => {
    expect(tipForNight(new Date(2026, 2, 10, 23, 0))).not.toBe(tipForNight(new Date(2026, 2, 11, 23, 0)));
  });

  it('every tip is bilingual and non-empty', () => {
    for (const tip of NIGHT_TIPS) {
      expect(tip.en.length).toBeGreaterThan(10);
      expect(tip.ar.length).toBeGreaterThan(10);
    }
  });
});

describe('isNightTime', () => {
  it.each([
    [21, true],
    [23, true],
    [3, true],
    [5, false],
    [14, false],
    [20, false],
  ])('hour %i → %s', (hour, expected) => {
    expect(isNightTime(new Date(2026, 0, 1, hour, 30))).toBe(expected);
  });
});
