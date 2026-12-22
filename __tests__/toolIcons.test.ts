import { ALL_TOOLS } from '@/lib/toolCatalog';
import { TOOL_ICON_ROUTES } from '@/components/toolIcons';

describe('tool icons', () => {
  test('every tool in the Tools tab has its own icon', () => {
    const missing = ALL_TOOLS.map((tool) => tool.route).filter((route) => !TOOL_ICON_ROUTES.includes(route));
    expect(missing).toEqual([]);
  });

  test('no icon is drawn for a tool that does not exist', () => {
    const routes = ALL_TOOLS.map((tool) => tool.route);
    expect(TOOL_ICON_ROUTES.filter((route) => !routes.includes(route))).toEqual([]);
  });
});
