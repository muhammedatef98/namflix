import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { syncWidgets } from '@/lib/widgetSync';
import { getLocales } from 'expo-localization';
import { translate, pick, type ArabicStyle, type Lang, type Localized, type StringKey } from '@/lib/i18n';

const STORAGE_KEY = 'namflix.lang';
const STYLE_KEY = 'namflix.arabicStyle';

/** Default to the device language on first run — Arabic device → Arabic app. */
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
  /** Fusha (default) or Egyptian colloquial; only matters when lang is 'ar'. */
  arabicStyle: ArabicStyle;
  isRTL: boolean;
  /** Translate a chrome string key. */
  t: (key: StringKey) => string;
  /** Resolve a bilingual content value. */
  tc: (value: Localized) => string;
  setLang: (lang: Lang) => void;
  setArabicStyle: (style: ArabicStyle) => void;
  toggle: () => void;
}

const LocaleContext = createContext<LocaleValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceDefault);
  const [arabicStyle, setStyleState] = useState<ArabicStyle>('fusha');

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

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).then(syncWidgets).catch(() => undefined);
  }, []);

  const setArabicStyle = useCallback((next: ArabicStyle) => {
    setStyleState(next);
    AsyncStorage.setItem(STYLE_KEY, next).then(syncWidgets).catch(() => undefined);
  }, []);

  const toggle = useCallback(() => setLang(lang === 'en' ? 'ar' : 'en'), [lang, setLang]);

  const t = useCallback((key: StringKey) => translate(key, lang, arabicStyle), [lang, arabicStyle]);
  const tc = useCallback((value: Localized) => pick(value, lang, arabicStyle), [lang, arabicStyle]);

  return (
    <LocaleContext.Provider value={{ lang, arabicStyle, isRTL: lang === 'ar', t, tc, setLang, setArabicStyle, toggle }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
