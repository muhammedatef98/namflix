/**
 * Home card: how many good nights this week, next to last week. Shown only
 * once at least two nights this week have an answer (diary or check-in).
 */
import { useReportVisibility } from '@/hooks/useReportVisibility';
import { useCallback, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT, KICKER_TRACKING, SPACE } from '@/constants/theme';
import { arNum } from '@/lib/clock';
import { loadDiary } from '@/lib/sleepDiary';
import { allNights } from '@/lib/nightTracking';
import { MIN_TRACKED_TO_SHOW, weekSummary, type WeekSummary } from '@/lib/weeklySummary';

export function WeeklySummaryCard({ onVisibilityChange }: { onVisibilityChange?: (visible: boolean) => void } = {}) {
  const { t, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  const router = useRouter();
  const [week, setWeek] = useState<WeekSummary | null>(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void Promise.all([loadDiary(), allNights()]).then(([entries, nights]) => {
        if (alive) setWeek(weekSummary(entries, nights));
      });
      return () => {
        alive = false;
      };
    }, []),
  );

  const hasWeek = week !== null && week.tracked >= MIN_TRACKED_TO_SHOW;
  useReportVisibility(hasWeek, onVisibilityChange);
  if (!week || !hasWeek) return null;

  const num = (n: number) => (lang === 'ar' ? arNum(String(n)) : String(n));
  const fill = (key: Parameters<typeof t>[0]) =>
    t(key).replace('{n}', num(week.good)).replace('{t}', num(week.tracked)).replace('{p}', num(week.prevGood));
  const compare =
    week.prevTracked === 0 ? null : week.good > week.prevGood ? 'weekBetter' : week.good === week.prevGood ? 'weekSame' : 'weekLower';

  return (
    <Pressable
      onPress={() => router.push('/diary')}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>{t('weekKicker')}</Text>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <Text style={[styles.big, { color: accent }]}>{num(week.good)}</Text>
        <Text style={[styles.text, isRTL && styles.rtl]}>{fill('weekGood')}</Text>
      </View>
      {compare && <Text style={[styles.sub, isRTL && styles.rtl]}>{fill(compare)}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.5)',
    padding: 16,
    marginTop: SPACE.cardGap,
  },
  pressed: { opacity: 0.75 },
  kicker: { fontSize: 11, fontFamily: FONT.bold, lineHeight: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  rowRTL: { flexDirection: 'row-reverse' },
  big: { fontSize: 40, lineHeight: 48, fontFamily: FONT.bold },
  text: { flex: 1, color: NightPalette.textPrimary, fontSize: 14.5, lineHeight: 22 },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 6 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
});
