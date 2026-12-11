/**
 * The 14-night program at a glance: "Night X of 14", a 14-segment bar and the
 * current run of consecutive nights. Never scolds — a missed night just means
 * the next night is waiting. Shown on the home screen and atop the program.
 */
import { useCallback, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { useFocusEffect } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT, KICKER_TRACKING, SPACE } from '@/constants/theme';
import { arabicDigits } from '@/lib/i18n';
import {
  PROGRAM,
  currentNight,
  loadProgress,
  programStreak,
  type ProgramProgress,
} from '@/lib/program';

interface Props {
  /** Tapping the card (home screen); omit on the program screen itself. */
  onPress?: () => void;
  /** Pass progress in when the parent already holds it (program screen). */
  progress?: ProgramProgress | null;
}

export function ProgramProgressCard({ onPress, progress: given }: Props) {
  const { t, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  const [loaded, setLoaded] = useState<ProgramProgress | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      if (given !== undefined) return;
      let alive = true;
      void loadProgress().then((p) => alive && setLoaded(p));
      return () => {
        alive = false;
      };
    }, [given]),
  );

  const progress = given !== undefined ? given : loaded;
  if (progress === undefined) return null;

  const num = (n: number) => (lang === 'ar' ? arabicDigits(n) : String(n));
  const total = PROGRAM.length;

  // Not started yet: an invitation, not a tracker.
  if (!progress) {
    if (!onPress) return null;
    return (
      <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>
          {t('programHomeKicker')}
        </Text>
        <Text style={[styles.title, isRTL && styles.rtl]}>{t('programHomeStart')}</Text>
        <Text style={[styles.sub, isRTL && styles.rtl]}>{t('programHomeStartSub')}</Text>
      </Pressable>
    );
  }

  const next = currentNight(progress);
  const streak = programStreak(progress);
  const doneCount = progress.done.length;

  const body = (
    <>
      <View style={[styles.headRow, isRTL && styles.rowRTL]}>
        <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>
          {t('programHomeKicker')}
        </Text>
        {streak > 0 && (
          <View style={[styles.streak, { borderColor: accent }]}>
            <Text style={[styles.streakText, { color: accent }]}>
              {`${num(streak)} ${streak === 1 ? t('streakNight') : t('streakNights')}`}
            </Text>
          </View>
        )}
      </View>
      <Text style={[styles.title, isRTL && styles.rtl]}>
        {next ? `${t('programNight')} ${num(next)} ${t('quizOf')} ${num(total)}` : t('programAllDone')}
      </Text>
      <View style={[styles.bar, isRTL && styles.rowRTL]} accessibilityLabel={`${num(doneCount)} / ${num(total)}`}>
        {PROGRAM.map((night) => (
          <View
            key={night.n}
            style={[
              styles.seg,
              progress.done.includes(night.n) && { backgroundColor: accent },
              night.n === 7 && (isRTL ? styles.segWeekRTL : styles.segWeek),
            ]}
          />
        ))}
      </View>
      <Text style={[styles.sub, isRTL && styles.rtl]}>{next ? t('programNoGuilt') : t('programAllDoneSub')}</Text>
    </>
  );

  if (!onPress) return <Animated.View entering={FadeIn.duration(400)} style={styles.card}>{body}</Animated.View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACE.cardGap,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.35)',
    backgroundColor: 'rgba(36,17,9,0.6)',
    padding: 18,
  },
  pressed: { opacity: 0.88 },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: 11.5, fontFamily: FONT.bold, lineHeight: 18 },
  title: { color: '#F2C9A6', fontSize: 20, fontFamily: FONT.bold, lineHeight: 30, marginTop: 4 },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 8 },
  streak: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  streakText: { fontSize: 11.5, fontFamily: FONT.bold, lineHeight: 16 },
  bar: { flexDirection: 'row', gap: 4, marginTop: 12 },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(242,201,166,0.14)' },
  segWeek: { marginRight: 4 },
  segWeekRTL: { marginLeft: 4 },
});
