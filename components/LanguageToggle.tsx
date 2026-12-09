import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT } from '@/constants/theme';
import type { ArabicStyle, Lang } from '@/lib/i18n';

type Segment<T extends string> = { value: T; label: string; a11y: string };

const LANGS: readonly Segment<Lang>[] = [
  { value: 'en', label: 'EN', a11y: 'English' },
  { value: 'ar', label: 'AR', a11y: 'العربية' },
];

const STYLES: readonly Segment<ArabicStyle>[] = [
  { value: 'fusha', label: 'فصحى', a11y: 'العربية الفصحى' },
  { value: 'eg', label: 'مصري', a11y: 'العامية المصرية' },
];

function Pill<T extends string>({
  items,
  value,
  onChange,
  small,
}: {
  items: readonly Segment<T>[];
  value: T;
  onChange: (v: T) => void;
  small?: boolean;
}) {
  return (
    <View style={[styles.wrap, small && styles.wrapSmall]} accessibilityRole="radiogroup">
      {items.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.a11y}
            style={[styles.segment, small && styles.segmentSmall, on && (small ? styles.activeSmall : styles.active)]}
          >
            <Text style={[styles.label, small && styles.labelSmall, on && (small ? styles.activeLabelSmall : styles.activeLabel)]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * EN / AR switch. Choosing AR reveals a second, smaller choice underneath:
 * فصحى or مصري. Persists via LocaleContext.
 */
export function LanguageToggle() {
  const { lang, arabicStyle, setLang, setArabicStyle } = useLocale();

  return (
    <View style={styles.stack}>
      <Pill items={LANGS} value={lang} onChange={setLang} />
      {lang === 'ar' && (
        <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(150)}>
          <Pill items={STYLES} value={arabicStyle} onChange={setArabicStyle} small />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { alignItems: 'center', gap: 6 },
  wrap: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
    overflow: 'hidden',
    backgroundColor: 'rgba(36,17,9,0.5)',
  },
  wrapSmall: { borderColor: 'rgba(140,42,18,0.3)' },
  segment: { paddingHorizontal: 13, paddingVertical: 6, minWidth: 42, alignItems: 'center' },
  segmentSmall: { paddingHorizontal: 10, paddingVertical: 3, minWidth: 40 },
  active: { backgroundColor: NightPalette.amber },
  activeSmall: { backgroundColor: 'rgba(224,138,74,0.22)' },
  label: { color: NightPalette.dimText, fontSize: 13, lineHeight: 19, fontFamily: FONT.bold },
  labelSmall: { fontSize: 11.5, lineHeight: 17 },
  activeLabel: { color: NightPalette.voidBlack },
  activeLabelSmall: { color: NightPalette.amber },
});
