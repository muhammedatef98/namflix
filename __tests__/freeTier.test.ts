// The permanently free tier is the single source of truth for what locks.
// These guard it so a refactor can't silently paywall the free experiences or
// quietly open a premium one.
import { isFreeRoute, isFreeTrack } from '@/lib/freeTier';

describe('free routes', () => {
  it('keeps the signature free experiences open', () => {
    for (const r of ['/breathe', '/shuffle', '/rescue', '/boring']) {
      expect(isFreeRoute(r)).toBe(true);
    }
  });

  it('locks everything not explicitly free', () => {
    for (const r of ['/program', '/mixer', '/descent', '/insights', '/window']) {
      expect(isFreeRoute(r)).toBe(false);
    }
  });

  it('ignores query strings when matching a route', () => {
    expect(isFreeRoute('/breathe?from=home')).toBe(true);
    expect(isFreeRoute('/program?source=lock_screen')).toBe(false);
  });
});

describe('free tracks', () => {
  it('keeps one sound from each family open', () => {
    for (const id of ['rain-soft', 'waves-real', 'fire-camp', 'brown-deep', 'crickets-night', 'fan-turn']) {
      expect(isFreeTrack(id)).toBe(true);
    }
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
