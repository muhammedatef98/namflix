import { neighborTrackId, layerSuggestions } from '@/lib/trackNav';

const list = [
  { id: 'a', category: 'rain' },
  { id: 'b', category: 'rain' },
  { id: 'c', category: 'rain' },
  { id: 'd', category: 'rain' },
] as const;
const all = () => true;

describe('next / previous sound', () => {
  test('moves forward and back within the list', () => {
    expect(neighborTrackId(list, 'b', 1, all)).toBe('c');
    expect(neighborTrackId(list, 'b', -1, all)).toBe('a');
  });

  test('wraps around at both ends', () => {
    expect(neighborTrackId(list, 'd', 1, all)).toBe('a');
    expect(neighborTrackId(list, 'a', -1, all)).toBe('d');
  });

  test('skips sounds the person cannot open', () => {
    const open = (id: string) => id !== 'c';
    expect(neighborTrackId(list, 'b', 1, open)).toBe('d');
  });

  test('nothing to move to: unknown id, or no other open sound', () => {
    expect(neighborTrackId(list, 'zzz', 1, all)).toBeNull();
    expect(neighborTrackId(list, 'a', 1, (id) => id === 'a')).toBeNull();
  });
});

describe('sounds to layer on top', () => {
  const tracks = [
    { id: 'r1', category: 'rain' },
    { id: 'r2', category: 'rain' },
    { id: 'w1', category: 'water' },
    { id: 'n1', category: 'noise' },
    { id: 'c1', category: 'cozy' },
    { id: 'c2', category: 'cozy' },
  ] as const;

  test('other kinds come first, never the sound already playing', () => {
    const out = layerSuggestions(tracks, 'r1', 10);
    expect(out).not.toContain('r1');
    expect(out.slice(0, 4)).toEqual(['w1', 'n1', 'c1', 'c2']);
    expect(out).toContain('r2');
  });

  test('takes one of each kind in turn, so one kind does not fill the list', () => {
    const many = [
      { id: 'x', category: 'noise' },
      { id: 'w1', category: 'water' },
      { id: 'w2', category: 'water' },
      { id: 'w3', category: 'water' },
      { id: 'c1', category: 'cozy' },
    ];
    expect(layerSuggestions(many, 'x', 3)).toEqual(['w1', 'c1', 'w2']);
  });

  test('keeps to the limit', () => {
    expect(layerSuggestions(tracks, 'r1', 3)).toHaveLength(3);
  });
});
