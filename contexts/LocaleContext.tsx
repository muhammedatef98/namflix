import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { syncWidgets } from '@/lib/widgetSync';
import { getLocales } from 'expo-localization';
import { translate, pick, type ArabicStyle, type Lang, type Localized, type StringKey } from '@/lib/i18n';

const STORAGE_KEY = 'namflix.lang';
const STYLE_KEY = 'namflix.arabicStyle';

/**
 * Language switch is a soft dip: the screen eases down, the words swap while
 * it is dim, then it eases back up. Never fully black, so it reads as a
 * crossfade rather than a blink.
 */
const SWAP_DIM_OPACITY = 0.2;
const SWAP_OUT_MS = 130;
const SWAP_IN_MS = 240;

/**
 * Default to the device language until the person picks one — Arabic device →
 * Arabic, anything else → English. A manual choice is saved and always wins.
 */
function deviceDefault(): Lang {
  try {
    const code = getLocales()[0]?.languageCode?.toLowerCase();
    return code === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

interface LocaleValue {
  lang: Lang;
  /** Egyptian colloquial (default) or Fusha; only matters when lang is 'ar'. */
  arabicStyle: ArabicStyle;
  isRTL: boolean;
  /** Translate a chrome string key. */
  t: (key: StringKey) => string;
  /** Resolve a bilingual content value. */
  tc: (value: Localized) => string;
  setLang: (lang: Lang) => void;
  setArabicStyle: (style: ArabicStyle) => void;
  toggle: () => void;
  /** Drives <LocaleTransition>; internal. */
  swapOpacity: SharedValue<number>;
}

const LocaleContext = createContext<LocaleValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceDefault);
  // Egyptian is the default Arabic; a saved Fusha choice still wins below.
  const [arabicStyle, setStyleState] = useState<ArabicStyle>('eg');

  useEffect(() => {
    // A saved choice always wins over the device default.
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'en' || saved === 'ar') setLangState(saved);
      })
      .catch(() => undefined);
    AsyncStorage.getItem(STYLE_KEY)
      .then((saved) => {
        if (saved === 'fusha' || saved === 'eg') setStyleState(saved);
      })
      .catch(() => undefined);
  }, []);

  const reduceMotion = useReducedMotion();
  const swapOpacity = useSharedValue(1);
  const swapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (swapTimer.current) clearTimeout(swapTimer.current);
  }, []);

  /** Dim, apply the change while dim, then bring the screen back. */
  const softSwap = useCallback(
    (apply: () => void) => {
      if (swapTimer.current) clearTimeout(swapTimer.current);
      if (reduceMotion) {
        apply();
        return;
      }
      swapOpacity.value = withTiming(SWAP_DIM_OPACITY, { duration: SWAP_OUT_MS });
      swapTimer.current = setTimeout(() => {
        swapTimer.current = null;
        apply();
        swapOpacity.value = withTiming(1, { duration: SWAP_IN_MS });
      }, SWAP_OUT_MS);
    },
    [reduceMotion, swapOpacity],
  );

  const setLang = useCallback(
    (next: Lang) => {
      softSwap(() => setLangState(next));
      AsyncStorage.setItem(STORAGE_KEY, next).then(syncWidgets).catch(() => undefined);
    },
    [softSwap],
  );

  const setArabicStyle = useCallback(
    (next: ArabicStyle) => {
      softSwap(() => setStyleState(next));
      AsyncStorage.setItem(STYLE_KEY, next).then(syncWidgets).catch(() => undefined);
    },
    [softSwap],
  );

  const toggle = useCallback(() => setLang(lang === 'en' ? 'ar' : 'en'), [lang, setLang]);

  const t = useCallback((key: StringKey) => translate(key, lang, arabicStyle), [lang, arabicStyle]);
  const tc = useCallback((value: Localized) => pick(value, lang, arabicStyle), [lang, arabicStyle]);

  return (
    <LocaleContext.Provider value={{ lang, arabicStyle, isRTL: lang === 'ar', t, tc, setLang, setArabicStyle, toggle, swapOpacity }}>
      {children}
    </LocaleContext.Provider>
  );
}

/**
 * Wrap the screens (not overlays) in this so a language change crossfades
 * instead of snapping. Opacity only — no layout work.
 */
export function LocaleTransition({ children }: { children: ReactNode }) {
  const { swapOpacity } = useLocale();
  const style = useAnimatedStyle(() => ({ opacity: swapOpacity.value }));
  return <Animated.View style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}

export function useLocale(): LocaleValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
