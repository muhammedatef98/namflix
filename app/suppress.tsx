import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { NightPalette, FONT } from '@/constants/theme';
import { useLocale } from '@/contexts/LocaleContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { useRecordTool } from '@/hooks/useRecordTool';

/**
 * Silent repetition (articulatory suppression — Levey et al., 1991). Saying a
 * meaningless word over and over in your head fills the verbal part of working
 * memory, leaving little room for wordy, wakeful thoughts. The word glows once
 * per beat; the user repeats it silently. Early evidence — labelled as such.
 */

const BEAT_MS = 2500; // one repetition every 2.5 s
const GLOW_MS = 700;
const SESSION_MAX_MS = 20 * 60 * 1000; // stop on its own after 20 minutes
const KEEP_AWAKE_TAG = 'namflix-suppress';
const WORD = { en: 'the', ar: 'ال' } as const;
const RED = '#FF3300';

export default function SuppressScreen() {
  useRecordTool('suppress');
  const { t, isRTL, lang } = useLocale();
  const reduceMotion = useReducedMotion();
  const [running, setRunning] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const glow = useSharedValue(0.25);

  const stop = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    cancelAnimation(glow);
    glow.value = 0.25;
    setRunning(false);
    void deactivateKeepAwake(KEEP_AWAKE_TAG);
  }, [glow]);

  const start = useCallback(() => {
    setRunning(true);
    void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    // Reduced motion: a gentle opacity beat only, no easing swell.
    const up = withTiming(1, { duration: reduceMotion ? 1 : GLOW_MS, easing: Easing.out(Easing.quad) });
    const down = withTiming(0.25, { duration: BEAT_MS - GLOW_MS, easing: Easing.in(Easing.quad) });
    glow.value = withRepeat(withSequence(up, down), -1);
    timeoutRef.current = setTimeout(stop, SESSION_MAX_MS);
  }, [glow, reduceMotion, stop]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      void deactivateKeepAwake(KEEP_AWAKE_TAG);
    },
    [],
  );

  const wordStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <LinearGradient colors={[NightPalette.deepEmber, '#0A0000']} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill}>
        <BackButton />

        {running ? (
          <Pressable style={styles.stage} onPress={stop} accessibilityRole="button" accessibilityLabel={t('suppressStop')}>
            <Animated.Text style={[styles.word, wordStyle]}>{WORD[lang === 'ar' ? 'ar' : 'en']}</Animated.Text>
            <Text style={styles.stageHint}>{t('suppressHint')}</Text>
          </Pressable>
        ) : (
          <View style={styles.intro}>
            <View style={[styles.badge, isRTL && styles.alignSelfEnd]}>
              <Text style={styles.badgeText}>{t('suppressBadge')}</Text>
            </View>
            <Text style={[styles.title, isRTL && styles.textRTL]}>{t('suppressTitle')}</Text>
            <Text style={[styles.lead, isRTL && styles.textRTL]}>{t('suppressLead')}</Text>

            <Pressable
              style={({ pressed }) => [styles.startBtn, isRTL && styles.alignSelfEnd, pressed && styles.pressed]}
              onPress={start}
              accessibilityRole="button"
            >
              <Text style={styles.startText}>{t('suppressStart')}</Text>
            </Pressable>

            <View style={styles.science}>
              <Text style={[styles.scienceLabel, isRTL && styles.textRTL]}>{t('whyThisWorks')}</Text>
              <Text style={[styles.scienceBody, isRTL && styles.textRTL]}>{t('suppressScience')}</Text>
              <Text style={[styles.scienceBasis, isRTL && styles.textRTL]}>{t('suppressBasis')}</Text>
            </View>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  alignSelfEnd: { alignSelf: 'flex-end' },
  intro: { flex: 1, paddingHorizontal: 28, paddingTop: 20 },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(224,168,74,0.5)',
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  badgeText: { color: '#E0A84A', fontSize: 11, fontFamily: FONT.bold, lineHeight: 17 },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  lead: { fontSize: 15, lineHeight: 25, color: NightPalette.dimText, marginTop: 12 },
  startBtn: {
    marginTop: 30,
    alignSelf: 'flex-start',
    paddingVertical: 15,
    paddingHorizontal: 34,
    borderRadius: 999,
    backgroundColor: NightPalette.amber,
  },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.88 },
  startText: { color: NightPalette.voidBlack, fontSize: 15, lineHeight: 24, fontFamily: FONT.bold },
  science: {
    marginTop: 'auto',
    marginBottom: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(140,42,18,0.2)',
    paddingTop: 16,
  },
  scienceLabel: { color: NightPalette.amber, fontSize: 11, lineHeight: 17 },
  scienceBody: { color: NightPalette.textPrimary, fontSize: 15, lineHeight: 24, marginTop: 8 },
  scienceBasis: { color: NightPalette.dimText, fontSize: 11, lineHeight: 18, marginTop: 10, fontStyle: 'italic' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  word: { fontSize: 72, lineHeight: 110, fontFamily: FONT.light, color: RED, textAlign: 'center' },
  stageHint: { position: 'absolute', bottom: 40, fontSize: 12, lineHeight: 18, color: 'rgba(255,51,0,0.35)' },
});
