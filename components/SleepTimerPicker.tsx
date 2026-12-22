/**
 * Sleep-timer chips plus a "stops in N min" line. Used by the player and the
 * mixer. Tapping the active chip cancels the timer.
 */
import { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import * as Haptics from '@/lib/haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT } from '@/constants/theme';
import { arabicDigits } from '@/lib/i18n';
import { TIMER_OPTIONS, minutesLeft } from '@/lib/sleepTimer';

type Props = {
  timerMin: number | null;
  endsAt: number | null;
  onSelect: (min: number | null) => void;
  accent?: string;
  /** Hide the small "stops in N min" line when the screen shows its own. */
  showLeft?: boolean;
};

export function SleepTimerPicker({ timerMin, endsAt, onSelect, accent = NightPalette.amber, showLeft = true }: Props) {
  const { t, lang, isRTL } = useLocale();
  const [now, setNow] = useState(Date.now());
  const num = (n: number) => (lang === 'ar' ? arabicDigits(n) : String(n));

  useEffect(() => {
    if (!endsAt) return;
    // Read the clock now too, not only on the next tick: a stale `now` from
    // before the timer was set would show one minute too many.
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [endsAt]);

  const label = (min: number) =>
    min < 60
      ? `${num(min)} ${t('minShort')}`
      : `${lang === 'ar' ? num(min / 60) : String(min / 60)} ${t('hourShort')}`;

  return (
    <View>
      <Text style={styles.label}>{t('sleepTimer')}</Text>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => undefined);
            onSelect(null);
          }}
          accessibilityRole="button"
          accessibilityState={{ selected: timerMin === null }}
          style={[styles.chip, timerMin === null && { backgroundColor: accent, borderColor: accent }]}
        >
          <Text style={[styles.chipText, timerMin === null && styles.chipTextOn]} numberOfLines={1}>
            {t('timerOffShort')}
          </Text>
        </Pressable>
        {TIMER_OPTIONS.map((min) => {
          const on = timerMin === min;
          return (
            <Pressable
              key={min}
              onPress={() => {
                Haptics.selectionAsync().catch(() => undefined);
                onSelect(on ? null : min);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.chip, on && { backgroundColor: accent, borderColor: accent }]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>{label(min)}</Text>
            </Pressable>
          );
        })}
      </View>
      {showLeft && endsAt !== null && (
        <Text style={styles.left}>{t('timerLeft').replace('{n}', num(minutesLeft(endsAt, now)))}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: NightPalette.dimText, fontSize: 12, marginTop: 18, marginBottom: 12, lineHeight: 18, textAlign: 'center' },
  // One row, equal widths: seven options never wrap into an orphan line.
  row: { flexDirection: 'row', gap: 6 },
  rowRTL: { flexDirection: 'row-reverse' },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 2,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
  },
  chipText: { color: NightPalette.dimText, fontSize: 13, lineHeight: 20 },
  chipTextOn: { color: NightPalette.voidBlack, fontFamily: FONT.bold },
  left: { color: NightPalette.dimText, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 10 },
});
