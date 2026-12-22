/**
 * A small, quiet celebration when a week of the program (7 nights) or the whole
 * program (14) is finished. A warm card and one success haptic — no confetti at
 * bedtime. Dismissed with a tap.
 */
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AppText';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import * as Haptics from '@/lib/haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Logo } from '@/components/Logo';
import { NightPalette, FONT } from '@/constants/theme';
import type { Milestone } from '@/lib/program';
import { INSTAGRAM_HANDLE } from '@/lib/links';
import { shareView } from '@/lib/shareImage';

export function MilestoneCelebration({ milestone, onClose }: { milestone: Milestone; onClose: () => void }) {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }, []);

  const week = milestone === 'week1';
  const shotRef = useRef<View>(null);
  const share = () =>
    void shareView(shotRef, `${week ? t('shareWeekText') : t('shareDoneText')} — Namflix`, t('shareTitle'));
  return (
    <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(250)} style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('celebrateClose')} />
      <Animated.View entering={ZoomIn.springify().damping(16)} style={styles.wrap}>
        {/* The captured part: what lands in someone's story. */}
        <View ref={shotRef} collapsable={false} style={[styles.card, { borderColor: accent }]}>
          <View style={[styles.glow, { backgroundColor: accent }]} />
          <Logo size={56} color={accent} />
          <Text style={[styles.count, { color: accent }]}>{week ? t('shareSevenBig') : t('shareFourteenBig')}</Text>
          <Text style={[styles.title, isRTL && styles.rtl]}>{week ? t('celebrateWeekTitle') : t('celebrateDoneTitle')}</Text>
          <Text style={[styles.body, isRTL && styles.rtl]}>{week ? t('celebrateWeekBody') : t('celebrateDoneBody')}</Text>
          <Text style={styles.brand}>{`Namflix · ${INSTAGRAM_HANDLE}`}</Text>
        </View>
        <View style={[styles.actions, isRTL && styles.rowRTL]}>
          <Pressable onPress={share} accessibilityRole="button" style={({ pressed }) => [styles.btn, { backgroundColor: accent }, pressed && styles.pressed]}>
            <Text style={styles.btnText}>{t('shareCta')}</Text>
          </Pressable>
          <Pressable onPress={onClose} accessibilityRole="button" style={({ pressed }) => [styles.ghost, { borderColor: accent }, pressed && styles.pressed]}>
            <Text style={[styles.ghostText, { color: accent }]}>{t('celebrateClose')}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,2,1,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  wrap: { width: '100%', maxWidth: 360, alignItems: 'center' },
  card: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 26,
    paddingVertical: 30,
    paddingHorizontal: 24,
    backgroundColor: NightPalette.deepEmber,
    overflow: 'hidden',
    gap: 12,
  },
  glow: { position: 'absolute', top: -80, width: 220, height: 160, borderRadius: 110, opacity: 0.18 },
  title: { color: '#F2C9A6', fontSize: 24, fontFamily: FONT.bold, lineHeight: 34, textAlign: 'center' },
  body: { color: NightPalette.textPrimary, opacity: 0.85, fontSize: 15, lineHeight: 24, textAlign: 'center' },
  rtl: { writingDirection: 'rtl' },
  count: { fontSize: 64, lineHeight: 74, fontFamily: FONT.bold },
  brand: { marginTop: 10, color: NightPalette.dimText, fontSize: 12, lineHeight: 18, letterSpacing: 0.4 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 18 },
  rowRTL: { flexDirection: 'row-reverse' },
  btn: { borderRadius: 999, paddingVertical: 12, paddingHorizontal: 28 },
  ghost: { borderRadius: 999, paddingVertical: 11, paddingHorizontal: 24, borderWidth: 1 },
  ghostText: { fontSize: 15, fontFamily: FONT.medium, lineHeight: 22 },
  btnText: { color: NightPalette.voidBlack, fontSize: 15, fontFamily: FONT.bold, lineHeight: 22 },
  pressed: { opacity: 0.85 },
});
