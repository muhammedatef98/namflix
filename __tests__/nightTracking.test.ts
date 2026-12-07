import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  nightKey,
  recordToolUse,
  rateNight,
  pendingCheckIn,
  toolStats,
  sleepSummary,
  type NightRecord,
} from '@/lib/nightTracking';

const NIGHTS_KEY = 'namflix.nights';

/** N days before a YYYY-MM-DD night key. */
function daysBefore(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - n);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

async function seed(nights: NightRecord[]): Promise<void> {
  await AsyncStorage.setItem(NIGHTS_KEY, JSON.stringify(nights));
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('recordToolUse', () => {
  it('records a tool once per night (idempotent)', async () => {
    await recordToolUse('breathe');
    await recordToolUse('breathe');
    await recordToolUse('sound');
    const raw = await AsyncStorage.getItem(NIGHTS_KEY);
    const nights = JSON.parse(raw as string) as NightRecord[];
    const tonight = nights.find((n) => n.night === nightKey());
    expect(tonight?.tools.sort()).toEqual(['breathe', 'sound']);
  });
});

describe('rateNight + pendingCheckIn', () => {
  it('surfaces the most recent unrated past night, then clears it once rated', async () => {
    const today = nightKey();
    const y1 = daysBefore(today, 1);
    await seed([{ night: y1, tools: ['breathe'] }]);

    const pending = await pendingCheckIn();
    expect(pending?.night).toBe(y1);

    await rateNight(y1, 'easy');
    expect(await pendingCheckIn()).toBeNull();
  });
});

describe('toolStats', () => {
  it('scores tools by average rating and sorts best first', async () => {
    const today = nightKey();
    await seed([
      { night: daysBefore(today, 1), tools: ['breathe'], rating: 'easy' },
      { night: daysBefore(today, 2), tools: ['breathe', 'worry'], rating: 'hard' },
      { night: daysBefore(today, 3), tools: ['worry'], rating: 'hard' },
    ]);
    const { stats, totalRated } = await toolStats();
    expect(totalRated).toBe(3);
    const breathe = stats.find((s) => s.toolId === 'breathe');
    const worry = stats.find((s) => s.toolId === 'worry');
    expect(breathe?.score).toBe(50); // (100 + 0) / 2
    expect(worry?.score).toBe(0); // (0 + 0) / 2
    expect(stats[0].toolId).toBe('breathe'); // higher score first
  });
});

describe('sleepSummary', () => {
  it('counts a consecutive streak of nights with tool use', async () => {
    const today = nightKey();
    await seed([
      { night: daysBefore(today, 1), tools: ['breathe'] },
      { night: daysBefore(today, 2), tools: ['sound'] },
      { night: daysBefore(today, 3), tools: ['worry'] },
      // gap at day 4 breaks the streak
      { night: daysBefore(today, 5), tools: ['breathe'] },
    ]);
    const s = await sleepSummary();
    expect(s.streak).toBe(3);
    expect(s.totalNights).toBe(4);
  });

  it('averages the weekly score over rated nights only', async () => {
    const today = nightKey();
    await seed([
      { night: daysBefore(today, 1), tools: ['breathe'], rating: 'easy' }, // 100
      { night: daysBefore(today, 2), tools: ['breathe'], rating: 'slow' }, // 50
      { night: daysBefore(today, 3), tools: ['breathe'] }, // unrated, ignored
    ]);
    const s = await sleepSummary();
    expect(s.weeklyScore).toBe(75);
    expect(s.weeklyRated).toBe(2);
  });

  it('returns a null score and no trend with no data', async () => {
    const s = await sleepSummary();
    expect(s.streak).toBe(0);
    expect(s.weeklyScore).toBeNull();
    expect(s.trend).toBeNull();
  });
});
