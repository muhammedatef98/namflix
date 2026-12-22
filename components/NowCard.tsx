import { useCallback, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { useFocusEffect } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { NightPalette, FONT, KICKER_TRACKING, SPACE } from '@/constants/theme';
import { Chevron } from '@/components/Chevron';
import { dayPhase, suggestionFor } from '@/lib/dayPhase';
import { hasLoggedLastNight, loadDiary } from '@/lib/sleepDiary';
import { PremiumBadge } from '@/components/PremiumBadge';
import { useReportVisibility } from '@/hooks/useReportVisibility';

/**
 * One step that fits the time of day (see lib/dayPhase). Renders nothing until
 * the diary has loaded, so a morning prompt never flashes for someone who has
 * already logged last night.
 */
export function NowCard({ onVisibilityChange }: { onVisibilityChange?: (visible: boolean) => void } = {}) {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const { open, isLocked } = useFeatureGate();
  const [logged, setLogged] = useState<boolean | null>(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadDiary().then((entries) => alive && setLogged(hasLoggedLastNight(entries)));
      return () => {
        alive = false;
      };
    }, []),
  );

  const s = logged === null ? null : suggestionFor(dayPhase(), logged);
  useReportVisibility(s !== null, onVisibilityChange);
  if (!s) return null;

  return (
    <Pressable
      onPress={() => open(s.route)}
      accessibilityRole="button"
      accessibilityLabel={`${t(s.kicker)} · ${t(s.title)}`}
      style={({ pressed }) => [styles.card, { borderColor: accent }, pressed && styles.pressed]}
    >
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View style={[styles.dot, { backgroundColor: accent }]} />
        <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING]}>{t(s.kicker)}</Text>
        {isLocked(s.route) && (
          <View style={styles.lock}>
            <PremiumBadge compact />
          </View>
        )}
      </View>
      <View style={[styles.row, styles.body, isRTL && styles.rowRTL]}>
        <View style={styles.text}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t(s.title)}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t(s.sub)}</Text>
        </View>
        <Chevron color={accent} isRTL={isRTL} size={20} strokeWidth={2.4} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACE.cardGap,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(74,26,10,0.42)',
    shadowColor: '#C24E1A',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowRTL: { flexDirection: 'row-reverse' },
  body: { marginTop: 8, gap: 12 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  kicker: { fontSize: 11.5, fontFamily: FONT.bold, lineHeight: 18 },
  lock: { marginHorizontal: 4 },
  text: { flex: 1 },
  title: { color: '#F2C9A6', fontSize: 19, fontFamily: FONT.bold, lineHeight: 28 },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 3 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
