import {
  toggleNight,
  unlockedNights,
  currentNight,
  programStreak,
  milestoneFor,
  type ProgramProgress,
} from '@/lib/program';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 22, 0);
const fresh = (startedAt = '2026-12-01'): ProgramProgress => ({ startedAt, done: [], doneOn: {} });

describe('program pacing', () => {
  test('night 1 is open on the first day', () => {
    expect(unlockedNights(fresh(), at(2026, 12, 1))).toBe(1);
  });

  test('the next night waits until tomorrow after a completion', () => {
    const p = toggleNight(fresh(), 1, at(2026, 12, 1));
    expect(unlockedNights(p, at(2026, 12, 1))).toBe(1);
    expect(unlockedNights(p, at(2026, 12, 2))).toBe(2);
  });

  test('a gap never skips ahead or locks anything', () => {
    let p = toggleNight(fresh(), 1, at(2026, 12, 1));
    p = toggleNight(p, 2, at(2026, 12, 2));
    // Five days away: night 3 is simply waiting.
    expect(unlockedNights(p, at(2026, 12, 7))).toBe(3);
    expect(currentNight(p)).toBe(3);
  });

  test('old saved progress keeps its calendar unlocks', () => {
    const legacy: ProgramProgress = { startedAt: '2026-12-01', done: [] };
    expect(unlockedNights(legacy, at(2026, 12, 5))).toBe(5);
  });
});

describe('programStreak', () => {
  test('counts consecutive days and survives until tonight', () => {
    let p = toggleNight(fresh(), 1, at(2026, 12, 1));
    p = toggleNight(p, 2, at(2026, 12, 2));
    p = toggleNight(p, 3, at(2026, 12, 3));
    expect(programStreak(p, at(2026, 12, 3))).toBe(3);
    expect(programStreak(p, at(2026, 12, 4))).toBe(3);
  });

  test('restarts after a missed day without touching progress', () => {
    let p = toggleNight(fresh(), 1, at(2026, 12, 1));
    p = toggleNight(p, 2, at(2026, 12, 4));
    expect(programStreak(p, at(2026, 12, 4))).toBe(1);
    expect(p.done).toEqual([1, 2]);
  });
});

describe('milestones', () => {
  test('fires at seven nights and at fourteen', () => {
    let p = fresh();
    for (let n = 1; n <= 6; n++) p = toggleNight(p, n, at(2026, 12, n));
    const seventh = toggleNight(p, 7, at(2026, 12, 7));
    expect(milestoneFor(p, seventh)).toBe('week1');
    let q = seventh;
    for (let n = 8; n <= 13; n++) q = toggleNight(q, n, at(2026, 12, n));
    expect(milestoneFor(q, toggleNight(q, 14, at(2026, 12, 14)))).toBe('complete');
  });

  test('un-ticking never celebrates', () => {
    const p = toggleNight(fresh(), 1, at(2026, 12, 1));
    expect(milestoneFor(p, toggleNight(p, 1))).toBeNull();
  });
});
