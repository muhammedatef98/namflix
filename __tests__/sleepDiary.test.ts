import { recentNightKeys } from '@/lib/sleepDiary';

describe('recentNightKeys', () => {
  test('starts at the night just ended and walks back across a month edge', () => {
    // 08:00 on 2 March → last night is 1 March.
    const keys = recentNightKeys(3, new Date(2026, 2, 2, 8, 0));
    expect(keys).toEqual(['2026-03-01', '2026-02-28', '2026-02-27']);
  });
});
