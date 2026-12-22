import { recentToolRoutes } from '@/lib/recentTools';

const known = ['/breathe', '/worry', '/pmr', '/descent', '/todo', '/count'];

describe('recently used tools', () => {
  test('newest night first, most recent use first within a night', () => {
    const nights = [
      { night: '2026-12-19', tools: ['pmr'] },
      { night: '2026-12-20', tools: ['breathe', 'worry'] },
    ];
    expect(recentToolRoutes(nights, known)).toEqual(['/worry', '/breathe', '/pmr']);
  });

  test('a tool used on several nights appears once, at its latest use', () => {
    const nights = [
      { night: '2026-12-18', tools: ['breathe'] },
      { night: '2026-12-19', tools: ['todo'] },
      { night: '2026-12-20', tools: ['breathe'] },
    ];
    expect(recentToolRoutes(nights, known)).toEqual(['/breathe', '/todo']);
  });

  test('ignores things that are not tools on this screen, like sounds', () => {
    const nights = [{ night: '2026-12-20', tools: ['sound', 'mystery', 'count'] }];
    expect(recentToolRoutes(nights, known)).toEqual(['/count']);
  });

  test('keeps at most the limit, and nothing for a new user', () => {
    const nights = [{ night: '2026-12-20', tools: ['breathe', 'worry', 'pmr', 'descent', 'todo'] }];
    expect(recentToolRoutes(nights, known, 4)).toHaveLength(4);
    expect(recentToolRoutes([], known)).toEqual([]);
  });
});
