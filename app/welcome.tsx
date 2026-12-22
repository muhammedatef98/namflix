import { useState } from 'react';
import { View, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Text } from '@/components/AppText';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Haptics from '@/lib/haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Logo } from '@/components/Logo';
import { StarField } from '@/components/StarField';
import { Chevron } from '@/components/Chevron';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';
import { arabicDigits } from '@/lib/i18n';
import {
  QUESTIONS,
  BEDTIME_FOR_SLOT,
  recommendPlan,
  saveProfile,
  type BedtimeSlot,
  type SleepProfile,
} from '@/lib/onboarding';
import { saveBedtime } from '@/lib/bedtime';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { track, type OnboardingExit } from '@/lib/analytics';

// Set once the first-run flow has been seen, so it never shows again.
export const WELCOME_SEEN_KEY = 'namflix.welcomeSeen';

// Steps: 0 = intro, 1..3 = questions, 4 = personal plan.
const PLAN_STEP = QUESTIONS.length + 1;

export default function WelcomeScreen() {
  const router = useRouter();
  const { t, tc, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<SleepProfile>({});
  const { open } = useFeatureGate();

  const num = (n: number) => (lang === 'ar' ? arabicDigits(n) : String(n));

  const markSeen = () => AsyncStorage.setItem(WELCOME_SEEN_KEY, '1').catch(() => undefined);
  const answeredCount = () => Object.values(answers).filter(Boolean).length;
  const report = (exit: OnboardingExit) => track('onboarding_finished', { exit, answered: answeredCount() });

  // The walkthrough was pushed over the home tabs; close it rather than stack
  // a second home screen on top.
  const leave = () => {
    void markSeen();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  // Skipping the whole flow lands on the home screen, never on a paywall.
  const skipAll = () => {
    report('skip');
    leave();
  };

  // The point of the questions: send the person straight to the tool that fits.
  const startFirstTool = () => {
    const first = plan[0];
    report('tool');
    leave();
    if (first) open(first.route);
  };

  const goHome = () => {
    report('home');
    leave();
  };

  // A one-minute baseline now, so the person can see the change after the program.
  const takeSleepCheck = () => {
    report('sleepcheck');
    void markSeen();
    router.replace('/sleepcheck');
  };

  const seePremium = () => {
    report('premium');
    void markSeen();
    router.replace('/premium?source=onboarding');
  };

  // Record one answer (or a skip, with id null) and move on. Saved after every
  // step so leaving half-way still keeps what was answered.
  const answer = (key: keyof SleepProfile, id: string | null) => {
    Haptics.selectionAsync().catch(() => undefined);
    const next: SleepProfile = id ? { ...answers, [key]: id } : answers;
    setAnswers(next);
    void saveProfile(next);
    if (key === 'bedtime' && id) void saveBedtime(BEDTIME_FOR_SLOT[id as BedtimeSlot]);
    setStep(step + 1);
  };

  const plan = recommendPlan(answers);
  const question = step >= 1 && step <= QUESTIONS.length ? QUESTIONS[step - 1] : null;

  return (
    <LinearGradient colors={['#4A1A0A', NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill}>
        <View style={[styles.topRow, isRTL && styles.rowRTL]}>
          {step > 0 && step < PLAN_STEP ? (
            <View style={styles.progress}>
              {QUESTIONS.map((_, i) => (
                <View
                  key={i}
                  style={[styles.progressBar, { backgroundColor: i < step ? accent : 'rgba(242,201,166,0.18)' }]}
                />
              ))}
            </View>
          ) : (
            <View />
          )}
          <Pressable onPress={skipAll} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('welcomeSkip')}>
            <Text style={styles.skip}>{t('welcomeSkip')}</Text>
          </Pressable>
        </View>

        {step === 0 && (
          <Animated.View key="intro" entering={FadeIn.duration(500)} exiting={FadeOut.duration(200)} style={styles.center}>
            <Logo size={76} color={accent} />
            <Text style={[styles.title, isRTL && styles.rtl]}>{t('welcomeTitle1')}</Text>
            <Text style={[styles.body, isRTL && styles.rtl]}>{t('welcomeBody1')}</Text>
            <Text style={[styles.body, styles.bodySoft, isRTL && styles.rtl]}>{t('welcomeBody3')}</Text>
          </Animated.View>
        )}

        {question && (
          <Animated.View key={question.key} entering={FadeIn.duration(450)} exiting={FadeOut.duration(150)} style={styles.questionWrap}>
            <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>
              {`${t('quizStep')} ${num(step)} ${t('quizOf')} ${num(QUESTIONS.length)}`}
            </Text>
            <Text style={[styles.qTitle, isRTL && styles.rtl]}>{tc(question.title)}</Text>
            <ScrollView style={styles.fill} contentContainerStyle={styles.options} showsVerticalScrollIndicator={false}>
              {question.options.map((o) => (
                <Pressable
                  key={o.id}
                  onPress={() => answer(question.key, o.id)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.option,
                    isRTL && styles.rowRTL,
                    pressed && { borderColor: accent, backgroundColor: 'rgba(194,78,26,0.16)' },
                  ]}
                >
                  <Text style={[styles.optionText, isRTL && styles.rtl]}>{tc(o.label)}</Text>
                  <Chevron color={NightPalette.dimText} isRTL={isRTL} size={18} />
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => answer(question.key, null)} hitSlop={8} style={styles.skipQ} accessibilityRole="button">
              <Text style={styles.skipQText}>{t('quizSkipQuestion')}</Text>
            </Pressable>
            <Text style={[styles.privacy, isRTL && styles.rtl]}>{t('quizPrivacy')}</Text>
          </Animated.View>
        )}

        {step === PLAN_STEP && (
          <Animated.View key="plan" entering={FadeIn.duration(600)} style={styles.fill}>
            <ScrollView contentContainerStyle={styles.planScroll} showsVerticalScrollIndicator={false}>
              <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>{t('planKicker')}</Text>
              <Text style={[styles.qTitle, isRTL && styles.rtl]}>{t('planTitle')}</Text>
              <Text style={[styles.planSub, isRTL && styles.rtl]}>{t('planSub')}</Text>
              {plan.map((item, i) => (
                <View key={item.route} style={[styles.planItem, isRTL && styles.rowRTL]}>
                  <View style={[styles.planNum, { borderColor: accent }]}>
                    <Text style={[styles.planNumText, { color: accent }]}>{num(i + 1)}</Text>
                  </View>
                  <View style={styles.planText}>
                    <Text style={[styles.planItemTitle, isRTL && styles.rtl]}>{tc(item.title)}</Text>
                    <Text style={[styles.planItemWhy, isRTL && styles.rtl]}>{tc(item.why)}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {step === 0 && (
          <View style={styles.footer}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => undefined);
                setStep(1);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cta, { backgroundColor: accent }, pressed && styles.pressed]}
            >
              <Text style={styles.ctaText}>{t('welcomeStart')}</Text>
            </Pressable>
          </View>
        )}

        {step === PLAN_STEP && plan[0] && (
          <View style={styles.footer}>
            <Pressable
              onPress={startFirstTool}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cta, { backgroundColor: accent }, pressed && styles.pressed]}
            >
              <Text style={styles.ctaText}>{`${t('planStartWith')} ${tc(plan[0].title)}`}</Text>
            </Pressable>
            <Pressable onPress={takeSleepCheck} hitSlop={8} accessibilityRole="button" style={styles.checkLink}>
              <Text style={[styles.checkLinkText, { color: accent }]}>{t('planSleepCheck')}</Text>
            </Pressable>
            <View style={[styles.secondaryRow, isRTL && styles.rowRTL]}>
              <Pressable onPress={goHome} hitSlop={8} accessibilityRole="button">
                <Text style={styles.secondaryText}>{t('planGoHome')}</Text>
              </Pressable>
              <Pressable onPress={seePremium} hitSlop={8} accessibilityRole="button">
                <Text style={styles.secondaryText}>{t('planSeePremium')}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  checkLink: { alignSelf: 'center', marginTop: 14 },
  checkLinkText: { fontSize: 13.5, lineHeight: 20, fontFamily: FONT.medium, textAlign: 'center' },
  fill: { flex: 1 },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    minHeight: 40,
  },
  progress: { flexDirection: 'row', gap: 6, flex: 1, maxWidth: 160 },
  progressBar: { flex: 1, height: 3, borderRadius: 2 },
  skip: { color: NightPalette.dimText, fontSize: 14, fontFamily: FONT.medium, lineHeight: 20, padding: 6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36, gap: 18 },
  title: { color: '#F2C9A6', fontSize: 30, fontFamily: FONT.bold, lineHeight: 42, textAlign: 'center' },
  body: { color: NightPalette.textPrimary, fontSize: 16, lineHeight: 26, textAlign: 'center', maxWidth: 340 },
  bodySoft: { opacity: 0.7, fontSize: 14, lineHeight: 23 },
  questionWrap: { flex: 1, paddingHorizontal: 24, paddingTop: 40 },
  kicker: { fontSize: 12, fontFamily: FONT.bold, lineHeight: 18 },
  qTitle: { color: '#F2C9A6', fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, marginTop: 10 },
  options: { marginTop: 28, gap: 12, paddingBottom: 8 },
  skipQ: { alignSelf: 'center', paddingVertical: 10, marginTop: 6 },
  skipQText: { color: NightPalette.dimText, fontSize: 14, fontFamily: FONT.medium, lineHeight: 20, textDecorationLine: 'underline' },
  secondaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingHorizontal: 4 },
  secondaryText: { color: NightPalette.dimText, fontSize: 13, fontFamily: FONT.medium, lineHeight: 20 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.28)',
    backgroundColor: 'rgba(36,17,9,0.7)',
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  optionText: { flex: 1, color: NightPalette.textPrimary, fontSize: 16, fontFamily: FONT.medium, lineHeight: 24 },
  privacy: { color: NightPalette.dimText, fontSize: 12, lineHeight: 18, marginTop: 20, textAlign: 'center' },
  planScroll: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 24 },
  planSub: { color: NightPalette.textPrimary, opacity: 0.8, fontSize: 15, lineHeight: 24, marginTop: 10, marginBottom: 22 },
  planItem: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
    backgroundColor: 'rgba(36,17,9,0.72)',
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.2)',
  },
  planNum: { width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  planNumText: { fontSize: 15, fontFamily: FONT.bold, lineHeight: 20 },
  planText: { flex: 1, gap: 4 },
  planItemTitle: { color: '#F2C9A6', fontSize: 17, fontFamily: FONT.bold, lineHeight: 26 },
  planItemWhy: { color: NightPalette.textPrimary, opacity: 0.8, fontSize: 14, lineHeight: 22 },
  footer: { paddingHorizontal: 28, paddingBottom: 12 },
  cta: { borderRadius: 999, paddingVertical: 17, alignItems: 'center' },
  ctaText: { color: NightPalette.voidBlack, fontSize: 16, fontFamily: FONT.bold, lineHeight: 22 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
});
