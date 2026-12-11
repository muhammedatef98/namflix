/**
 * Seven little columns, one per night: height = sleep efficiency, colour =
 * how the morning felt. Empty nights stay as a faint dot — no red, no guilt.
 */
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { arNum } from '@/lib/clock';
import { recentNightKeys, type DiaryEntry, type MorningFeel } from '@/lib/sleepDiary';

const BAR_MAX = 64;
const FEEL_OPACITY: Record<MorningFeel, number> = { rested: 1, ok: 0.8, tired: 0.55, drained: 0.35 };

function weekday(key: string, lang: string): string {
  const [y, m, d] = key.split('-').map(Number);
  // The night belongs to its evening; label it by the morning after.
  const morning = new Date(y, m - 1, d + 1);
  try {
    return morning.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { weekday: 'narrow' });
  } catch {
    return String(morning.getDate());
  }
}

export function DiaryWeekStrip({ entries }: { entries: readonly DiaryEntry[] }) {
  const { t, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  const byNight = new Map(entries.map((e) => [e.night, e]));
  // Oldest on the reading-start side.
  const keys = recentNightKeys(7).reverse();
  const any = keys.some((k) => byNight.has(k));

  return (
    <View style={styles.card}>
      <Text style={[styles.title, isRTL && styles.rtl]}>{t('diaryWeekTitle')}</Text>
      {!any ? (
        <Text style={[styles.empty, isRTL && styles.rtl]}>{t('diaryWeekEmpty')}</Text>
      ) : (
        <View style={[styles.row, isRTL && styles.rowRTL]}>
          {keys.map((k) => {
            const e = byNight.get(k);
            const se = typeof e?.se === 'number' ? e.se : null;
            const h = se === null ? 0 : Math.max(6, Math.round((se / 100) * BAR_MAX));
            return (
              <View key={k} style={styles.col} accessibilityLabel={se === null ? weekday(k, lang) : `${weekday(k, lang)} ${se}%`}>
                <Text style={styles.value}>{se === null ? '' : lang === 'ar' ? arNum(String(se)) : String(se)}</Text>
                <View style={styles.track}>
                  {se === null ? (
                    <View style={styles.dot} />
                  ) : (
                    <View
                      style={[styles.bar, { height: h, backgroundColor: accent, opacity: e?.feel ? FEEL_OPACITY[e.feel] : 0.8 }]}
                    />
                  )}
                </View>
                <Text style={styles.day}>{weekday(k, lang)}</Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.45)',
    padding: 16,
  },
  title: { color: '#F2C9A6', fontSize: 14, fontFamily: FONT.medium, lineHeight: 22, marginBottom: 12 },
  empty: { color: NightPalette.dimText, fontSize: 12.5, lineHeight: 19 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowRTL: { flexDirection: 'row-reverse' },
  col: { alignItems: 'center', flex: 1 },
  value: { color: NightPalette.dimText, fontSize: 10.5, lineHeight: 14, height: 14 },
  track: { height: BAR_MAX, justifyContent: 'flex-end', alignItems: 'center', marginVertical: 6 },
  bar: { width: 14, borderRadius: 7 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(242,201,166,0.2)' },
  day: { color: NightPalette.dimText, fontSize: 11, lineHeight: 16 },
});
