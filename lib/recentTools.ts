/**
 * The tools someone used most recently, for the "used recently" row on the
 * Tools tab. Built from the nightly log (lib/nightTracking), where each tool
 * screen records its id: the route without the leading slash.
 */
interface NightTools {
  night: string;
  tools: readonly string[];
}

export const RECENT_TOOLS_LIMIT = 4;

export function recentToolRoutes(
  nights: readonly NightTools[],
  knownRoutes: readonly string[],
  limit: number = RECENT_TOOLS_LIMIT,
): string[] {
  const known = new Set(knownRoutes);
  const newestFirst = [...nights].sort((a, b) => b.night.localeCompare(a.night));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of newestFirst) {
    for (const id of [...n.tools].reverse()) {
      const route = `/${id}`;
      if (!known.has(route) || seen.has(route)) continue;
      seen.add(route);
      out.push(route);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
