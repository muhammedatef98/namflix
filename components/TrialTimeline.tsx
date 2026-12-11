import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT } from '@/constants/theme';
import type { StringKey } from '@/lib/i18n';

const STEPS: { label: StringKey; body: StringKey }[] = [
  { label: 'timelineToday', body: 'timelineTodayBody' },
  { label: 'timelineRemind', body: 'timelineRemindBody' },
  { label: 'timelineEnd', body: 'timelineEndBody' },
];

/**
 * "How your free trial works" — three dated steps that make the trial terms
 * explicit (today → reminder → first charge). Rendered only when the store
 * reports a real free trial; the reminder step is backed by an actual local
 * notification scheduled on purchase (lib/trialReminder.ts).
 */
export function TrialTimeline({ accent }: { accent: string }) {
  const { t, isRTL } = useLocale();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, isRTL && styles.rtl]}>{t('timelineTitle')}</Text>
      {STEPS.map((s, i) => {
        const last = i === STEPS.length - 1;
        return (
          <View key={s.label} style={[styles.row, isRTL && styles.rowRTL]}>
            <View style={styles.rail}>
              <View style={[styles.dot, { borderColor: accent }, i === 0 && { backgroundColor: accent }]} />
              {!last && <View style={[styles.line, { backgroundColor: accent }]} />}
            </View>
            <View style={[styles.text, !last && styles.textGap]}>
              <Text style={[styles.label, { color: accent }, isRTL && styles.rtl]}>{t(s.label)}</Text>
              <Text style={[styles.body, isRTL && styles.rtl]}>{t(s.body)}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'rgba(36,17,9,0.72)',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.2)',
  },
  title: { color: '#F2C9A6', fontSize: 15, fontFamily: FONT.bold, lineHeight: 22, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 14 },
  rowRTL: { flexDirection: 'row-reverse' },
  rail: { alignItems: 'center', width: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, marginTop: 4 },
  line: { width: 2, flex: 1, opacity: 0.35, marginVertical: 3 },
  text: { flex: 1 },
  textGap: { paddingBottom: 14 },
  label: { fontSize: 13, fontFamily: FONT.bold, lineHeight: 20 },
  body: { color: NightPalette.textPrimary, fontSize: 15, lineHeight: 24, opacity: 0.85 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
});
