import { useCallback, useMemo, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import * as Haptics from '@/lib/haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { Chevron } from '@/components/Chevron';
import { ChipRow, type ChipOption } from '@/components/ChipRow';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';
import { arNum, formatDuration, formatHour } from '@/lib/clock';
import { NOTABLE_JETLAG_MIN } from '@/lib/socialJetlag';
import {
  averageEfficiency,
  diaryJetlag,
  efficiencyBand,
  loadDiary,
  saveDiaryEntry,
  sleepEfficiency,
  MORNING_FEELS,
  type DiaryEntry,
  type MorningFeel,
} from '@/lib/sleepDiary';
import { DiaryWeekStrip } from '@/components/DiaryWeekStrip';
import { maybeAskForReview } from '@/lib/rating';
import { track } from '@/lib/analytics';
import { syncDiaryNight } from '@/lib/health';
import { HealthNote } from '@/components/HealthNote';

/**
 * Sleep diary — the CBT-I measurement. One morning entry gives sleep
 * efficiency; the 7-night average tells the sleep window when to widen.
 */

const BED_HOURS = [21, 22, 23, 0, 1, 2];
const WAKE_HOURS = [4, 5, 6, 7, 8, 9, 10];
const MINUTES = [0, 15, 30, 45];
const DURATIONS = [0, 10, 20, 30, 45, 60, 90];
const WAKEUPS = [0, 1, 2, 3, 4];
const FEEL_KEY = { rested: 'feelRested', ok: 'feelOk', tired: 'feelTired', drained: 'feelDrained' } as const;
const AVG_NIGHTS = 7;

const GUIDE_KEY = { high: 'diaryGuideHigh', mid: 'diaryGuideMid', low: 'diaryGuideLow' } as const;

export default function DiaryScreen() {
  const { t, isRTL, lang } = useLocale();
  const { accent } = useTheme();
  const { open } = useFeatureGate();
  const ar = lang === 'ar';

  const [bedH, setBedH] = useState(23);
  const [bedM, setBedM] = useState(0);
  const [wakeH, setWakeH] = useState(7);
  const [wakeM, setWakeM] = useState(0);
  const [latency, setLatency] = useState(20);
  const [awake, setAwake] = useState(10);
  const [freeDay, setFreeDay] = useState(false);
  const [wakeups, setWakeups] = useState(1);
  const [feel, setFeel] = useState<MorningFeel>('ok');
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadDiary().then((list) => alive && setEntries(list));
      return () => {
        alive = false;
      };
    }, []),
  );

  const num = (n: number) => (ar ? arNum(String(n)) : String(n));
  const pct = (n: number) => `${num(n)}%`;
  const hourOpts = (hours: number[]): ChipOption<number>[] =>
    hours.map((h) => ({ value: h, label: formatHour(h, ar) }));
  const minuteOpts: ChipOption<number>[] = MINUTES.map((m) => {
    const raw = `:${String(m).padStart(2, '0')}`;
    return { value: m, label: ar ? arNum(raw) : raw };
  });
  const durationOpts: ChipOption<number>[] = DURATIONS.map((d) => ({
    value: d,
    label: `${num(d)} ${t('diaryMinUnit')}`,
  }));

  const result = useMemo(
    () =>
      sleepEfficiency({
        bedMin: bedH * 60 + bedM,
        wakeMin: wakeH * 60 + wakeM,
        latencyMin: latency,
        awakeMin: awake,
      }),
    [bedH, bedM, wakeH, wakeM, latency, awake],
  );
  const band = result.se === null ? null : efficiencyBand(result.se);
  const avg = averageEfficiency(entries, AVG_NIGHTS);
  const jetlag = diaryJetlag(entries);
  const wakeOpts: ChipOption<number>[] = WAKEUPS.map((n) => ({ value: n, label: n === 4 ? `${num(4)}+` : num(n) }));
  const feelOpts: ChipOption<MorningFeel>[] = MORNING_FEELS.map((f) => ({ value: f, label: t(FEEL_KEY[f]) }));
  const dayOpts: ChipOption<boolean>[] = [
    { value: false, label: t('diaryDayWork') },
    { value: true, label: t('diaryDayFree') },
  ];

  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setSaved(false);
  };

  const save = async () => {
    if (result.se === null) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    const timing = { bedMin: bedH * 60 + bedM, latencyMin: latency, freeDay, wakeups, feel };
    const next = await saveDiaryEntry(result, timing);
    setEntries(next);
    if (next[0]) void syncDiaryNight(next[0].night, timing.bedMin, wakeH * 60 + wakeM, latency);
    setSaved(true);
    // A logged night is a finished step — the one moment a review ask is fair.
    void maybeAskForReview('diaryLogged');
    track('diary_logged', {});
  };

  const q = (key: Parameters<typeof t>[0]) => (
    <Text style={[styles.q, isRTL && styles.textRTL]}>{t(key)}</Text>
  );

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('diaryTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('diarySub')}</Text>

          {q('diaryQBed')}
          <ChipRow options={hourOpts(BED_HOURS)} selected={bedH} onSelect={touch(setBedH)} accent={accent} isRTL={isRTL} />
          <ChipRow options={minuteOpts} selected={bedM} onSelect={touch(setBedM)} accent={accent} isRTL={isRTL} />

          {q('diaryQWake')}
          <ChipRow options={hourOpts(WAKE_HOURS)} selected={wakeH} onSelect={touch(setWakeH)} accent={accent} isRTL={isRTL} />
          <ChipRow options={minuteOpts} selected={wakeM} onSelect={touch(setWakeM)} accent={accent} isRTL={isRTL} />

          {q('diaryQLatency')}
          <ChipRow options={durationOpts} selected={latency} onSelect={touch(setLatency)} accent={accent} isRTL={isRTL} />

          {q('diaryQAwake')}
          <ChipRow options={durationOpts} selected={awake} onSelect={touch(setAwake)} accent={accent} isRTL={isRTL} />

          {q('diaryQWakeups')}
          <ChipRow options={wakeOpts} selected={wakeups} onSelect={touch(setWakeups)} accent={accent} isRTL={isRTL} />

          {q('diaryQFeel')}
          <ChipRow options={feelOpts} selected={feel} onSelect={touch(setFeel)} accent={accent} isRTL={isRTL} />

          {q('diaryQDay')}
          <ChipRow options={dayOpts} selected={freeDay} onSelect={touch(setFreeDay)} accent={accent} isRTL={isRTL} />

          {/* Result */}
          <View style={[styles.result, { borderColor: accent }]}>
            <Text style={[styles.kicker, !isRTL && KICKER_TRACKING, isRTL && styles.textRTL]}>{t('diaryResultLabel')}</Text>
            <Text style={[styles.bigValue, { color: accent }, isRTL && styles.textRTL]}>
              {result.se === null ? '—' : pct(result.se)}
            </Text>
            <View style={[styles.split, isRTL && styles.rowRTL]}>
              <View style={styles.splitCell}>
                <Text style={styles.splitCaption}>{t('diaryTST')}</Text>
                <Text style={styles.splitValue}>{formatDuration(result.tst, ar)}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.splitCell}>
                <Text style={styles.splitCaption}>{t('diaryTIB')}</Text>
                <Text style={styles.splitValue}>{formatDuration(result.tib, ar)}</Text>
              </View>
            </View>
            {band && <Text style={[styles.guide, isRTL && styles.textRTL]}>{t(GUIDE_KEY[band])}</Text>}

            <Pressable
              onPress={save}
              disabled={result.se === null}
              accessibilityRole="button"
              style={({ pressed }) => [styles.save, { backgroundColor: accent }, pressed && styles.pressed]}
            >
              <Text style={styles.saveText}>{t('diaryLog')}</Text>
            </Pressable>
            {saved && (
              <Animated.Text entering={FadeIn} style={styles.savedText}>
                {t('diarySaved')}
              </Animated.Text>
            )}
            <HealthNote kind="sleep" />
          </View>

          <DiaryWeekStrip entries={entries} />

          {/* Rolling average → window */}
          <View style={styles.avgCard}>
            <View style={[styles.avgRow, isRTL && styles.rowRTL]}>
              <Text style={[styles.avgLabel, isRTL && styles.textRTL]}>{t('diaryAvgLabel')}</Text>
              {avg !== null && (
                <Text style={[styles.avgValue, { color: accent }]}>{pct(avg)}</Text>
              )}
            </View>
            {avg === null && <Text style={[styles.avgEmpty, isRTL && styles.textRTL]}>{t('diaryNoData')}</Text>}
            <Pressable
              onPress={() => open('/window')}
              accessibilityRole="link"
              style={({ pressed }) => [styles.link, isRTL && styles.rowRTL, pressed && styles.pressed]}
            >
              <Text style={[styles.linkText, { color: accent }]}>{t('diaryOpenWindow')}</Text>
              <Chevron color={accent} isRTL={isRTL} size={14} />
            </Pressable>
          </View>

          {/* Social jetlag: work-day vs free-day mid-sleep */}
          <View style={styles.avgCard}>
            <View style={[styles.avgRow, isRTL && styles.rowRTL]}>
              <Text style={[styles.avgLabel, isRTL && styles.textRTL]}>{t('jetlagLabel')}</Text>
              {jetlag !== null && (
                <Text style={[styles.avgValue, { color: accent }]}>{formatDuration(jetlag.minutes, ar)}</Text>
              )}
            </View>
            <Text style={[styles.avgEmpty, isRTL && styles.textRTL]}>
              {jetlag === null
                ? t('jetlagNoData')
                : jetlag.minutes >= NOTABLE_JETLAG_MIN
                  ? t('jetlagHigh')
                  : t('jetlagLow')}
            </Text>
          </View>

          <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('diaryEvidence')}</Text>
          <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('jetlagEvidence')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 26, paddingTop: 12, paddingBottom: 40 },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  sub: { fontSize: 15, lineHeight: 24, color: NightPalette.dimText, marginTop: 4 },
  q: { fontSize: 14, fontFamily: FONT.medium, color: '#F2C9A6', marginTop: 22, marginBottom: 10, lineHeight: 22 },
  result: {
    marginTop: 26,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: 'rgba(74,26,10,0.55)',
    padding: 22,
    shadowColor: '#C24E1A',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  kicker: { fontSize: 12, fontFamily: FONT.bold, color: NightPalette.dimText },
  bigValue: { fontSize: 52, lineHeight: 64, fontFamily: FONT.black, marginTop: 4 },
  split: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  splitCell: { flex: 1 },
  splitCaption: { fontSize: 11, lineHeight: 17, color: NightPalette.dimText, textAlign: 'center' },
  splitValue: { fontSize: 17, lineHeight: 26, color: NightPalette.textPrimary, fontFamily: FONT.medium, textAlign: 'center' },
  divider: { width: 1, height: 30, backgroundColor: 'rgba(140,42,18,0.45)' },
  guide: { fontSize: 13, lineHeight: 21, color: '#E0B896', marginTop: 14 },
  save: { marginTop: 18, borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
  saveText: { fontSize: 15, fontFamily: FONT.bold, color: NightPalette.voidBlack },
  savedText: { fontSize: 13, lineHeight: 20, color: '#E0B896', textAlign: 'center', marginTop: 10 },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.85 },
  avgCard: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.6)',
    padding: 18,
  },
  avgRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  avgLabel: { fontSize: 14, color: NightPalette.textPrimary, fontFamily: FONT.medium, lineHeight: 22 },
  avgValue: { fontSize: 26, lineHeight: 34, fontFamily: FONT.bold },
  avgEmpty: { fontSize: 12, lineHeight: 19, color: NightPalette.dimText, marginTop: 6 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  linkText: { fontSize: 14, fontFamily: FONT.medium, lineHeight: 21 },
  evidence: { color: NightPalette.dimText, fontSize: 12, lineHeight: 20, marginTop: 18, fontStyle: 'italic' },
});
