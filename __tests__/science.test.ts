import AsyncStorage from '@react-native-async-storage/async-storage';
import { bathWindow, BATH_TEMP_MIN_C, BATH_TEMP_MAX_C } from '@/lib/bath';
import { midsleep, socialJetlag, type MidsleepNight } from '@/lib/socialJetlag';
import { diaryJetlag, loadDiary, saveDiaryEntry, type DiaryEntry } from '@/lib/sleepDiary';
import {
  SLEEP_BELIEFS,
  STRONG_AGREE,
  isComplete,
  loadBeliefRatings,
  saveBeliefRatings,
  strongBeliefs,
} from '@/lib/sleepBeliefs';
import { SLEEP_METHODS, routeForMethod } from '@/lib/sleepMethods';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('bathWindow', () => {
  it('opens two hours and closes one hour before bed', () => {
    expect(bathWindow(23 * 60)).toEqual({ start: 21 * 60, end: 22 * 60 });
  });

  it('wraps across midnight for a late bedtime', () => {
    expect(bathWindow(30)).toEqual({ start: 22 * 60 + 30, end: 23 * 60 + 30 });
  });

  it('uses the meta-analysis temperature range', () => {
    expect([BATH_TEMP_MIN_C, BATH_TEMP_MAX_C]).toEqual([40, 42.5]);
  });
});

const night = (bedMin: number, freeDay: boolean, tst = 480, latencyMin = 0): MidsleepNight => ({
  bedMin,
  latencyMin,
  tst,
  freeDay,
});

describe('social jetlag', () => {
  it('puts mid-sleep halfway through the sleep, measured from 18:00', () => {
    // asleep 23:00 for 8 h → mid-sleep 03:00 = 9 h after 18:00
    expect(midsleep(night(23 * 60, false))).toBe(9 * 60);
    // a 20-minute latency shifts sleep onset, not bedtime
    expect(midsleep(night(23 * 60, false, 480, 20))).toBe(9 * 60 + 20);
  });

  it('keeps nights that start after midnight continuous', () => {
    expect(midsleep(night(60, true))).toBe(11 * 60);
  });

  it('needs two of each kind of night', () => {
    expect(socialJetlag([night(23 * 60, false), night(23 * 60, false), night(60, true)])).toBeNull();
  });

  it('reports the gap and its direction', () => {
    const result = socialJetlag([
      night(23 * 60, false),
      night(23 * 60, false),
      night(60, true),
      night(60, true),
    ]);
    expect(result).toEqual({ minutes: 120, shift: 120 });
  });

  it('reads timing from diary entries and skips older entries without it', () => {
    const entries: DiaryEntry[] = [
      { night: 'a', se: 90, tst: 480, bedMin: 23 * 60, latencyMin: 0, freeDay: false },
      { night: 'b', se: 90, tst: 480, bedMin: 23 * 60, latencyMin: 0, freeDay: false },
      { night: 'c', se: 90, tst: 480, bedMin: 0, latencyMin: 0, freeDay: true },
      { night: 'd', se: 90, tst: 480, bedMin: 0, latencyMin: 0, freeDay: true },
      { night: 'e', se: 80, tst: 400 },
    ];
    expect(diaryJetlag(entries)).toEqual({ minutes: 60, shift: 60 });
  });

  it('saves bedtime, latency and day type with the entry', async () => {
    await saveDiaryEntry(
      { tib: 480, tst: 440, se: 92 },
      { bedMin: 23 * 60, latencyMin: 20, freeDay: true },
      new Date('2026-12-08T08:00:00'),
    );
    const [entry] = await loadDiary();
    expect(entry).toMatchObject({ bedMin: 1380, latencyMin: 20, freeDay: true, tst: 440 });
  });
});

describe('sleep beliefs', () => {
  it('has unique ids and both languages for every belief', () => {
    const ids = SLEEP_BELIEFS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of SLEEP_BELIEFS) {
      expect(b.statement.en && b.statement.ar && b.reframe.en && b.reframe.ar).toBeTruthy();
    }
  });

  it('returns only strongly held beliefs, strongest first', () => {
    const [a, b, c] = SLEEP_BELIEFS;
    const strong = strongBeliefs({ [a.id]: STRONG_AGREE, [b.id]: 4, [c.id]: STRONG_AGREE - 1 });
    expect(strong.map((x) => x.id)).toEqual([b.id, a.id]);
  });

  it('is complete only when every belief is rated', () => {
    const all = Object.fromEntries(SLEEP_BELIEFS.map((b) => [b.id, 0]));
    expect(isComplete(all)).toBe(true);
    expect(isComplete({})).toBe(false);
  });

  it('round-trips ratings and drops corrupt values', async () => {
    await saveBeliefRatings({ 'eight-hours': 3 });
    expect(await loadBeliefRatings()).toEqual({ 'eight-hours': 3 });
    await AsyncStorage.setItem('namflix.sleepBeliefs', JSON.stringify({ 'eight-hours': 9, pill: 'x', 'try-harder': 2 }));
    expect(await loadBeliefRatings()).toEqual({ 'try-harder': 2 });
  });
});

describe('method library links', () => {
  const route = (id: string) => {
    const m = SLEEP_METHODS.find((x) => x.id === id);
    return m ? routeForMethod(m) : undefined;
  };

  it('points each method at its new interactive tool', () => {
    expect(route('cognitive-restructuring')).toBe('/beliefs');
    expect(route('warm-bath')).toBe('/bath');
    expect(route('articulatory-suppression')).toBe('/suppress');
    expect(route('fixed-wake-time')).toBe('/diary');
  });
});
