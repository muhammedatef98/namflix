import { pick, translate, STRINGS, type StringKey } from '@/lib/i18n';
import { EG_STRINGS } from '@/lib/i18n.eg';

describe('Arabic style (Fusha / Egyptian)', () => {
  it('uses Fusha by default and the Egyptian line when chosen', () => {
    const v = { en: 'Hi', ar: 'مرحبًا', eg: 'أهلًا' };
    expect(pick(v, 'ar')).toBe('مرحبًا');
    expect(pick(v, 'ar', 'fusha')).toBe('مرحبًا');
    expect(pick(v, 'ar', 'eg')).toBe('أهلًا');
    expect(pick(v, 'en', 'eg')).toBe('Hi');
  });

  it('falls back to Fusha when a value has no Egyptian line', () => {
    expect(pick({ en: 'Rain', ar: 'مطر' }, 'ar', 'eg')).toBe('مطر');
  });

  it('translates chrome strings through the Egyptian overlay', () => {
    const key = Object.keys(EG_STRINGS)[0] as StringKey;
    expect(translate(key, 'ar', 'eg')).toBe(EG_STRINGS[key]);
    expect(translate(key, 'ar', 'fusha')).toBe(STRINGS[key].ar);
    expect(translate(key, 'en', 'eg')).toBe(STRINGS[key].en);
  });

  it('has no empty Egyptian lines and only known keys', () => {
    for (const [key, value] of Object.entries(EG_STRINGS)) {
      expect(key in STRINGS).toBe(true);
      expect(typeof value === 'string' && value.trim().length > 0).toBe(true);
    }
  });

  it('keeps {placeholders} identical to the Fusha line', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const [key, value] of Object.entries(EG_STRINGS)) {
      expect(`${key}:${holes(value as string)}`).toBe(`${key}:${holes(STRINGS[key as StringKey].ar)}`);
    }
  });
});
