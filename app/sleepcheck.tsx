/**
 * "How is your sleep?" — five quick questions, one at a time, then a score
 * out of 20 and, on later takes, the change since the first one.
 */
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';
import { arNum } from '@/lib/clock';
import {
  bandFor,
  changeSinceFirst,
  loadResults,
  MAX_SCORE,
  QUESTION_COUNT,
  saveResult,
  type CheckResult,
} from '@/lib/sleepCheck';
import { track } from '@/lib/analytics';

const Q_KEYS = ['checkQ1', 'checkQ2', 'checkQ3', 'checkQ4', 'checkQ5'] as const;
const A_KEYS = ['checkA0', 'checkA1', 'checkA2', 'checkA3', 'checkA4'] as const;
const BAND_KEY = { light: 'checkBandLight', moderate: 'checkBandModerate', heavy: 'checkBandHeavy' } as const;

export default function SleepCheckScreen() {
  const { t, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  const router = useRouter();
  const [answers, setAnswers] = useState<number[]>([]);
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [history, setHistory] = useState<CheckResult[]>([]);

  useEffect(() => {
    void loadResults().then(setHistory);
  }, []);

  const num = (n: number) => (lang === 'ar' ? arNum(String(n)) : String(n));
  const step = answers.length;

  const answer = async (value: number) => {
    if (answers.length >= QUESTION_COUNT) return;
    Haptics.selectionAsync().catch(() => undefined);
    const next = [...answers, value];
    setAnswers(next);
    if (next.length !== QUESTION_COUNT) return;
    const saved = await saveResult(next);
    setResults(saved);
    track('sleepcheck_completed', { band: bandFor(saved[0].score), takes: saved.length });
  };

  const latest = results?.[0];
  const change = results ? changeSinceFirst(results) : null;

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>
            {latest ? t('checkResultKicker') : `${num(step + 1)} / ${num(QUESTION_COUNT)}`}
          </Text>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('checkTitle')}</Text>

          {!latest && step < QUESTION_COUNT && (
            <Animated.View key={step} entering={FadeIn.duration(250)}>
              {step === 0 && <Text style={[styles.sub, isRTL && styles.rtl]}>{t('checkIntro')}</Text>}
              <Text style={[styles.q, isRTL && styles.rtl]}>{t(Q_KEYS[step])}</Text>
              {A_KEYS.map((k, v) => (
                <Pressable
                  key={k}
                  onPress={() => void answer(v)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.option, pressed && { borderColor: accent }]}
                >
                  <Text style={[styles.optionText, isRTL && styles.rtl]}>{t(k)}</Text>
                </Pressable>
              ))}
              {step > 0 && (
                <Pressable onPress={() => setAnswers(answers.slice(0, -1))} style={styles.backStep}>
                  <Text style={[styles.backText, isRTL && styles.rtl]}>{t('checkBackStep')}</Text>
                </Pressable>
              )}
              {step === 0 && history.length > 0 && (
                <Text style={[styles.note, isRTL && styles.rtl]}>
                  {t('checkLast').replace('{n}', num(history[0].score)).replace('{m}', num(MAX_SCORE))}
                </Text>
              )}
            </Animated.View>
          )}

          {latest && (
            <Animated.View entering={FadeIn.duration(300)} style={[styles.result, { borderColor: accent }]}>
              <Text style={[styles.score, { color: accent }]}>
                {num(latest.score)}
                <Text style={styles.outOf}>{` / ${num(MAX_SCORE)}`}</Text>
              </Text>
              <Text style={[styles.band, isRTL && styles.rtl]}>{t(BAND_KEY[bandFor(latest.score)])}</Text>
              {change !== null && (
                <Text style={[styles.change, isRTL && styles.rtl]}>
                  {change < 0
                    ? t('checkBetter').replace('{n}', num(-change))
                    : change === 0
                      ? t('checkSame')
                      : t('checkWorse').replace('{n}', num(change))}
                </Text>
              )}
              <Pressable
                onPress={() => router.replace('/program')}
                style={({ pressed }) => [styles.cta, { backgroundColor: accent }, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.ctaText}>{t('checkToProgram')}</Text>
              </Pressable>
            </Animated.View>
          )}

          <Text style={[styles.note, isRTL && styles.rtl]}>{t('checkDisclaimer')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 26, paddingTop: 12, paddingBottom: 48 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  kicker: { fontSize: 11, fontFamily: FONT.bold, lineHeight: 16 },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary, marginTop: 4 },
  sub: { fontSize: 15, lineHeight: 24, color: NightPalette.dimText, marginTop: 6 },
  q: { color: '#F2C9A6', fontSize: 18, lineHeight: 28, fontFamily: FONT.medium, marginTop: 22, marginBottom: 14 },
  option: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  optionText: { color: NightPalette.textPrimary, fontSize: 15, lineHeight: 22 },
  backStep: { marginTop: 6, paddingVertical: 8 },
  backText: { color: NightPalette.dimText, fontSize: 13, lineHeight: 20 },
  result: {
    marginTop: 24,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: 'rgba(74,26,10,0.55)',
    padding: 22,
    alignItems: 'center',
  },
  score: { fontSize: 56, lineHeight: 66, fontFamily: FONT.bold },
  outOf: { fontSize: 20, color: NightPalette.dimText },
  band: { color: NightPalette.textPrimary, fontSize: 14.5, lineHeight: 23, marginTop: 8, textAlign: 'center' },
  change: { color: '#F2C9A6', fontSize: 14, lineHeight: 22, marginTop: 12, textAlign: 'center' },
  cta: { marginTop: 18, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 26 },
  ctaText: { color: NightPalette.voidBlack, fontSize: 15, fontFamily: FONT.bold, lineHeight: 22 },
  note: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 22 },
});
