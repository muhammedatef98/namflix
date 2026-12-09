// The permanently free tier is the single source of truth for what locks.
// These guard it so a refactor can't silently paywall the free experiences or
// quietly open a premium one.
import { isFreeRoute, isFreeTrack, isFreeProgramNight, FREE_PROGRAM_NIGHTS } from '@/lib/freeTier';
import { SOUND_TRACKS } from '@/lib/soundTracks.data';

const FREE_TOOLS = [
  '/rescue', '/night', '/winddown', '/breathe', '/pmr', '/bodyscan', '/autogenic', '/grounding',
  '/imagery', '/shuffle', '/worry', '/count', '/suppress', '/paradox', '/beliefs', '/boring',
  '/diary', '/window', '/caffeine', '/bath', '/program',
];

describe('free routes', () => {
  it('keeps every tool open', () => {
    for (const r of FREE_TOOLS) expect(isFreeRoute(r)).toBe(true);
  });

  it('keeps the premium layer locked', () => {
    for (const r of ['/mixer', '/descent', '/insights', '/stories']) expect(isFreeRoute(r)).toBe(false);
  });

  it('ignores query strings when matching a route', () => {
    expect(isFreeRoute('/breathe?from=home')).toBe(true);
    expect(isFreeRoute('/mixer?source=lock_screen')).toBe(false);
  });
});

describe('program nights', () => {
  it('frees nights 1 to 3 only', () => {
    expect(FREE_PROGRAM_NIGHTS).toBe(3);
    expect([1, 2, 3].every(isFreeProgramNight)).toBe(true);
    expect([0, 4, 14].some(isFreeProgramNight)).toBe(false);
  });
});

describe('free tracks', () => {
  it('frees 15 sounds that all exist in the library', () => {
    const free = SOUND_TRACKS.filter((tr) => isFreeTrack(tr.id));
    expect(free).toHaveLength(15);
  });

  it('locks any other track', () => {
    expect(isFreeTrack('story-voyage')).toBe(false);
    expect(isFreeTrack('')).toBe(false);
  });

  it('resolves player routes through the track allow-list', () => {
    expect(isFreeRoute('/player/rain-soft')).toBe(true);
    expect(isFreeRoute('/player/story-voyage')).toBe(false);
  });
});
