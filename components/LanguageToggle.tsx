import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT } from '@/constants/theme';
import type { ArabicStyle, Lang } from '@/lib/i18n';

type Option = { lang: Lang; style?: ArabicStyle; label: string; a11y: string };

const OPTIONS: readonly Option[] = [
  { lang: 'en', label: 'EN', a11y: 'English' },
  { lang: 'ar', style: 'fusha', label: 'فصحى', a11y: 'العربية الفصحى' },
  { lang: 'ar', style: 'eg', label: 'مصري', a11y: 'العامية المصرية' },
];

/** EN / فصحى / مصري segmented switch. Persists via LocaleContext. */
export function LanguageToggle() {
  const { lang, arabicStyle, setLang, setArabicStyle } = useLocale();

  const isActive = (o: Option) => o.lang === lang && (o.lang === 'en' || o.style === arabicStyle);

  const choose = (o: Option) => {
    if (o.style) setArabicStyle(o.style);
    setLang(o.lang);
  };

  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {OPTIONS.map((o) => {
        const on = isActive(o);
        return (
          <Pressable
            key={o.label}
            onPress={() => choose(o)}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.a11y}
            style={[styles.segment, on && styles.active]}
          >
            <Text style={[styles.label, on && styles.activeLabel]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
    overflow: 'hidden',
    backgroundColor: 'rgba(36,17,9,0.5)',
  },
  segment: { paddingHorizontal: 11, paddingVertical: 6, minWidth: 40, alignItems: 'center' },
  active: { backgroundColor: NightPalette.amber },
  label: { color: NightPalette.dimText, fontSize: 13, lineHeight: 19, fontFamily: FONT.bold },
  activeLabel: { color: NightPalette.voidBlack },
});
