import { bandFor, changeSinceFirst, scoreAnswers, type CheckResult } from '@/lib/sleepCheck';

describe('sleep check', () => {
  test('scores 0-4 per answer and clamps bad input', () => {
    expect(scoreAnswers([0, 1, 2, 3, 4])).toBe(10);
    expect(scoreAnswers([9, -3, 2.4])).toBe(6);
  });

  test('bands', () => {
    expect(bandFor(5)).toBe('light');
    expect(bandFor(6)).toBe('moderate');
    expect(bandFor(12)).toBe('heavy');
  });

  test('change compares newest with the very first result', () => {
    const r = (score: number): CheckResult => ({ takenAt: '', answers: [], score });
    expect(changeSinceFirst([r(6)])).toBeNull();
    expect(changeSinceFirst([r(6), r(9), r(14)])).toBe(-8);
  });
});
