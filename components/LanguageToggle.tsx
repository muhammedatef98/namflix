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

/** A small header control: grows a little with large text, never enough to wrap. */
const TOGGLE_SCALE = 1.2;

function LangRow({ value, onChange }: { value: Lang; onChange: (v: Lang) => void }) {
  return (
    <View style={styles.langRow} accessibilityRole="radiogroup">
      {LANGS.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.a11y}
            style={[styles.langSeg, on && styles.langOn]}
          >
            <Text maxFontSizeMultiplier={TOGGLE_SCALE} numberOfLines={1} style={[styles.langLabel, on && styles.langLabelOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function StyleRow({ value, onChange }: { value: ArabicStyle; onChange: (v: ArabicStyle) => void }) {
  return (
    <View style={styles.styleRow} accessibilityRole="radiogroup">
      {STYLES.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.a11y}
            style={styles.styleSeg}
          >
            <Text maxFontSizeMultiplier={TOGGLE_SCALE} numberOfLines={1} style={[styles.styleLabel, on && styles.styleLabelOn]}>{o.label}</Text>
            <View style={[styles.dot, on && styles.dotOn]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * One small card: EN / AR on top; with AR, the فصحى / مصري choice sits
 * underneath in the same card, split by a hairline. Persists via LocaleContext.
 */
export function LanguageToggle() {
  const { lang, arabicStyle, setLang, setArabicStyle } = useLocale();

  return (
    <View style={styles.card}>
      <LangRow value={lang} onChange={setLang} />
      {lang === 'ar' && (
        <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(150)}>
          <View style={styles.hairline} />
          <StyleRow value={arabicStyle} onChange={setArabicStyle} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minWidth: 112,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(224,138,74,0.22)',
    backgroundColor: 'rgba(28,12,6,0.72)',
    padding: 3,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  langRow: { flexDirection: 'row', gap: 3 },
  langSeg: { flex: 1, borderRadius: 12, paddingVertical: 6, alignItems: 'center' },
  langOn: { backgroundColor: NightPalette.amber },
  langLabel: { color: NightPalette.dimText, fontSize: 12.5, lineHeight: 18, fontFamily: FONT.bold, letterSpacing: 0.6 },
  langLabelOn: { color: NightPalette.voidBlack },
  hairline: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(224,138,74,0.25)', marginHorizontal: 8, marginTop: 4 },
  styleRow: { flexDirection: 'row-reverse', paddingTop: 3, paddingBottom: 2 },
  styleSeg: { flex: 1, alignItems: 'center', paddingVertical: 3 },
  styleLabel: { color: NightPalette.dimText, fontSize: 12, lineHeight: 18, fontFamily: FONT.medium },
  styleLabelOn: { color: NightPalette.amber, fontFamily: FONT.bold },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 2, backgroundColor: 'transparent' },
  dotOn: { backgroundColor: NightPalette.amber },
});
