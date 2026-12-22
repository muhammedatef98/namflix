/**
 * Pure helpers for the player: which sound a swipe moves to, and which
 * sounds to offer as a second layer on top of the one playing.
 */
interface TrackLike {
  id: string;
  category: string;
}

/**
 * The next (`dir` 1) or previous (-1) sound in `list` after `currentId` that
 * `canOpen` allows, wrapping at the ends. Null when there is nowhere to go.
 */
export function neighborTrackId(
  list: readonly TrackLike[],
  currentId: string,
  dir: 1 | -1,
  canOpen: (id: string) => boolean,
): string | null {
  const start = list.findIndex((t) => t.id === currentId);
  if (start < 0) return null;
  for (let step = 1; step < list.length; step += 1) {
    const i = (start + dir * step + list.length * step) % list.length;
    if (canOpen(list[i].id)) return list[i].id;
  }
  return null;
}

/** Sounds to layer over `currentId`: other kinds first, then the same kind. */
export function layerSuggestions(
  tracks: readonly TrackLike[],
  currentId: string,
  limit: number,
): string[] {
  const current = tracks.find((t) => t.id === currentId);
  const others = tracks.filter((t) => t.id !== currentId);
  const differentKind = roundRobin(others.filter((t) => t.category !== current?.category));
  const sameKind = others.filter((t) => t.category === current?.category);
  return [...differentKind, ...sameKind].slice(0, limit).map((t) => t.id);
}

/** Interleave by category: first of each kind, then second of each, … */
function roundRobin<T extends TrackLike>(tracks: readonly T[]): T[] {
  const byKind = new Map<string, T[]>();
  for (const t of tracks) byKind.set(t.category, [...(byKind.get(t.category) ?? []), t]);
  const queues = [...byKind.values()];
  const out: T[] = [];
  for (let round = 0; out.length < tracks.length; round += 1) {
    for (const q of queues) if (round < q.length) out.push(q[round]);
  }
  return out;
}
