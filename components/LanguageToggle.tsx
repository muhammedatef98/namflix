import { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import Animated, {
  FadeIn,
  FadeOut,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import * as Haptics from '@/lib/haptics';
import { setClockFormat, useClockFormat, type ClockFormat } from '@/lib/timeFormat';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT, SPACE } from '@/constants/theme';
import type { ArabicStyle, Lang } from '@/lib/i18n';

type Segment<T extends string> = { value: T; label: string; a11y: string };

const LANGS: readonly Segment<Lang>[] = [
  { value: 'en', label: 'EN', a11y: 'English' },
  { value: 'ar', label: 'AR', a11y: 'العربية' },
];

const STYLES: readonly Segment<ArabicStyle>[] = [
  { value: 'eg', label: 'مصري', a11y: 'العامية المصرية' },
  { value: 'fusha', label: 'فصحى', a11y: 'العربية الفصحى' },
];

/** A small control: grows a little with large text, never enough to wrap. */
const TOGGLE_SCALE = 1.2;
const PILL_HEIGHT = 32;
/** Extra tappable area above and below the 32pt pill, to reach 44pt. */
const PILL_SLOP = (SPACE.touch - PILL_HEIGHT) / 2;
const PILL_PAD = 2;
const PILL_BORDER = 1;
/** Both sides share one width so the highlight can slide between them. */
const SEG_WIDTH = 46;
const THUMB_HEIGHT = PILL_HEIGHT - 2 * (PILL_PAD + PILL_BORDER);
const SLIDE_MS = 260;
const SLIDE_EASING = Easing.bezier(0.22, 1, 0.36, 1);

function tick() {
  Haptics.selectionAsync().catch(() => undefined);
}

/**
 * One small pill: EN | AR. The active side is filled orange; the other stays
 * readable but quieter. 32pt tall, 44pt to the touch. The order is fixed
 * (EN on the left) in both languages so it never jumps when you switch.
 * Shown only on Home and in Settings.
 */
export function LanguagePill() {
  const { lang, setLang, t } = useLocale();
  const reduceMotion = useReducedMotion();
  // Moves the highlight right away; the screen catches up a beat later.
  const [selected, setSelected] = useState<Lang>(lang);
  const progress = useSharedValue(lang === 'ar' ? 1 : 0);

  useEffect(() => setSelected(lang), [lang]);

  useEffect(() => {
    progress.value = withTiming(selected === 'ar' ? 1 : 0, {
      duration: reduceMotion ? 0 : SLIDE_MS,
      easing: SLIDE_EASING,
    });
  }, [selected, reduceMotion, progress]);

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: progress.value * SEG_WIDTH }] }));

  return (
    <View style={styles.pill} accessibilityRole="radiogroup" accessibilityLabel={t('languageLabel')}>
      <Animated.View pointerEvents="none" style={[styles.thumb, thumbStyle]} />
      {LANGS.map((o, i) => {
        const on = o.value === selected;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              if (on) return;
              tick();
              setSelected(o.value);
              setLang(o.value);
            }}
            hitSlop={{ top: PILL_SLOP, bottom: PILL_SLOP, left: 2, right: 2 }}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.a11y}
            style={({ pressed }) => [styles.seg, pressed && !on && styles.segPressed]}
          >
            <SegLabel label={o.label} progress={progress} activeAt={i} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Label colour follows the sliding highlight, so it never flips early. */
function SegLabel({ label, progress, activeAt }: { label: string; progress: SharedValue<number>; activeAt: number }) {
  const colorStyle = useAnimatedStyle(() => {
    const nearness = activeAt === 1 ? progress.value : 1 - progress.value;
    return { color: interpolateColor(nearness, [0, 1], [NightPalette.dimText, NightPalette.voidBlack]) };
  });
  return (
    <Animated.Text maxFontSizeMultiplier={TOGGLE_SCALE} numberOfLines={1} style={[styles.segLabel, colorStyle]}>
      {label}
    </Animated.Text>
  );
}

/**
 * مصري / فصحى — lives in Settings, under the language pill, and only shows
 * while the app is in Arabic.
 */
export function ArabicStyleSetting() {
  const { lang, arabicStyle, setArabicStyle, t } = useLocale();
  if (lang !== 'ar') return null;

  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(150)}>
      <Text style={styles.styleHeading}>{t('arabicStyleLabel')}</Text>
      <View style={styles.styleRow} accessibilityRole="radiogroup" accessibilityLabel={t('arabicStyleLabel')}>
        {STYLES.map((o) => {
          const on = o.value === arabicStyle;
          return (
            <Pressable
              key={o.value}
              onPress={() => {
                if (on) return;
                tick();
                setArabicStyle(o.value);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={o.a11y}
              style={({ pressed }) => [styles.styleChip, on && styles.styleChipOn, pressed && styles.segPressed]}
            >
              <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
              <Text style={[styles.styleLabel, on && styles.styleLabelOn]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: PILL_HEIGHT,
    flexDirection: 'row',
    // EN | AR reads left-to-right in both languages.
    direction: 'ltr',
    borderRadius: PILL_HEIGHT / 2,
    borderWidth: PILL_BORDER,
    borderColor: 'rgba(224,138,74,0.28)',
    backgroundColor: 'rgba(28,12,6,0.72)',
    padding: PILL_PAD,
  },
  thumb: {
    position: 'absolute',
    top: PILL_PAD,
    left: PILL_PAD,
    width: SEG_WIDTH,
    height: THUMB_HEIGHT,
    borderRadius: THUMB_HEIGHT / 2,
    backgroundColor: NightPalette.amber,
  },
  seg: {
    width: SEG_WIDTH,
    borderRadius: THUMB_HEIGHT / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segPressed: { opacity: 0.7 },
  segLabel: { fontSize: 13, lineHeight: 18, fontFamily: FONT.bold, letterSpacing: 0.6 },

  styleHeading: {
    color: NightPalette.dimText,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 16,
    marginBottom: 10,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  styleRow: { flexDirection: 'row-reverse', gap: 12 },
  styleChip: {
    flex: 1,
    minHeight: SPACE.touch,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
    paddingHorizontal: 16,
  },
  styleChipOn: { borderColor: NightPalette.amber, backgroundColor: 'rgba(74,26,10,0.6)' },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: NightPalette.dimText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: NightPalette.amber },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: NightPalette.amber },
  styleLabel: { color: NightPalette.dimText, fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  styleLabelOn: { color: '#F2C9A6', fontFamily: FONT.bold },
});

const CLOCKS: { value: ClockFormat; label: string; a11y: string }[] = [
  { value: '12', label: '12h', a11y: '12-hour clock' },
  { value: '24', label: '24h', a11y: '24-hour clock' },
];

/** 12h | 24h — same sliding pill as the language toggle, for Settings. */
export function ClockFormatPill() {
  const { t } = useLocale();
  const reduceMotion = useReducedMotion();
  const format = useClockFormat();
  const progress = useSharedValue(format === '24' ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(format === '24' ? 1 : 0, {
      duration: reduceMotion ? 0 : SLIDE_MS,
      easing: SLIDE_EASING,
    });
  }, [format, reduceMotion, progress]);

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: progress.value * SEG_WIDTH }] }));

  return (
    <View style={styles.pill} accessibilityRole="radiogroup" accessibilityLabel={t('clockFormatLabel')}>
      <Animated.View pointerEvents="none" style={[styles.thumb, thumbStyle]} />
      {CLOCKS.map((o, i) => {
        const on = o.value === format;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              if (on) return;
              tick();
              void setClockFormat(o.value);
            }}
            hitSlop={{ top: PILL_SLOP, bottom: PILL_SLOP, left: 2, right: 2 }}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.a11y}
            style={({ pressed }) => [styles.seg, pressed && !on && styles.segPressed]}
          >
            <SegLabel label={o.label} progress={progress} activeAt={i} />
          </Pressable>
        );
      })}
    </View>
  );
}
