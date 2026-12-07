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
  it('leads with mind tools for a racing mind', () => {
    expect(routes({ struggle: 'racing', latency: 'to60', goal: 'fallFaster' })).toEqual([
      '/shuffle',
      '/worry',
      '/descent',
    ]);
  });

  it('points long sleep latency at the CBT-I program', () => {
    expect(routes({ struggle: 'anxious', latency: 'over60', goal: 'fallFaster' })[2]).toBe('/program');
  });

  it('never repeats a tool', () => {
    const p: SleepProfile = { struggle: 'schedule', latency: 'over60', goal: 'routine' };
    const r = routes(p);
    expect(new Set(r).size).toBe(3);
    expect(r).toEqual(['/window', '/program', '/descent']);
  });

  it('returns three tools for every combination of answers', () => {
    for (const s of QUESTIONS[0].options)
      for (const l of QUESTIONS[1].options)
        for (const g of QUESTIONS[2].options) {
          const r = routes({ struggle: s.id, latency: l.id, goal: g.id });
          expect(r).toHaveLength(3);
          expect(new Set(r).size).toBe(3);
        }
  });
});

describe('profile storage', () => {
  beforeEach(() => AsyncStorage.clear());

  it('round-trips a saved profile', async () => {
    const p: SleepProfile = { struggle: 'waking', latency: 'under30', goal: 'stayAsleep' };
    await saveProfile(p);
    expect(await loadProfile()).toEqual(p);
  });

  it('returns null for missing or partial data', async () => {
    expect(await loadProfile()).toBeNull();
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify({ struggle: 'racing' }));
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
