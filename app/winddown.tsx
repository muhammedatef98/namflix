import { useCallback, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '@/lib/haptics';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { NightPalette, FONT } from '@/constants/theme';
import { nightKey } from '@/lib/nightTracking';
import { useRecordTool } from '@/hooks/useRecordTool';
import { arNum } from '@/lib/clock';

/**
 * Wind-down — six pre-sleep steps drawn from sleep hygiene and Bootzin's
 * stimulus control. Ticks are kept per night and reset at 18:00.
 */

const STORE_KEY = 'namflix.winddown';

const STEPS = [
  { title: 'winddown1', why: 'winddown1Why' },
  { title: 'winddown2', why: 'winddown2Why' },
  { title: 'winddown3', why: 'winddown3Why' },
  { title: 'winddown4', why: 'winddown4Why' },
  { title: 'winddown5', why: 'winddown5Why' },
  { title: 'winddown6', why: 'winddown6Why' },
] as const;

interface Stored {
  night: string;
  done: number[];
}

function Tick({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path d="M5 12.5 L10 17.5 L19 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export default function WinddownScreen() {
  useRecordTool('winddown');
  const { t, isRTL, lang } = useLocale();
  const { accent } = useTheme();
  const [done, setDone] = useState<number[]>([]);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      AsyncStorage.getItem(STORE_KEY)
        .then((raw) => {
          const parsed = raw ? (JSON.parse(raw) as Stored) : null;
          // A new evening starts a fresh list.
          if (alive) setDone(parsed?.night === nightKey() && Array.isArray(parsed.done) ? parsed.done : []);
        })
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, []),
  );

  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter((d) => d !== i) : [...done, i];
    const finished = next.length === STEPS.length;
    if (finished) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    else Haptics.selectionAsync().catch(() => undefined);
    setDone(next);
    const stored: Stored = { night: nightKey(), done: next };
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(stored)).catch(() => undefined);
  };

  const count = `${done.length}/${STEPS.length}`;
  const allDone = done.length === STEPS.length;

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={[styles.header, isRTL && styles.rowRTL]}>
            <Text style={[styles.title, isRTL && styles.textRTL]}>{t('winddownTitle')}</Text>
            <Text style={[styles.count, { color: accent }]}>{lang === 'ar' ? arNum(count) : count}</Text>
          </View>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('winddownSub')}</Text>

          {/* progress */}
          <View style={styles.track}>
            <View
              style={[
                styles.fillBar,
                { backgroundColor: accent, width: `${(done.length / STEPS.length) * 100}%` },
                isRTL && styles.fillRTL,
              ]}
            />
          </View>

          {STEPS.map((s, i) => {
            const on = done.includes(i);
            return (
              <Pressable
                key={s.title}
                onPress={() => toggle(i)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [
                  styles.step,
                  on && { borderColor: accent, backgroundColor: 'rgba(74,26,10,0.55)' },
                  isRTL && styles.rowRTL,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.box, on ? { backgroundColor: accent, borderColor: accent } : { borderColor: accent }]}>
                  {on && <Tick color={NightPalette.voidBlack} />}
                </View>
                <View style={styles.stepText}>
                  <Text style={[styles.stepTitle, on && styles.stepTitleDone, isRTL && styles.textRTL]}>{t(s.title)}</Text>
                  <Text style={[styles.stepWhy, isRTL && styles.textRTL]}>{t(s.why)}</Text>
                </View>
              </Pressable>
            );
          })}

          {allDone && (
            <Animated.Text entering={FadeIn.duration(600)} style={[styles.done, { color: accent }]}>
              {t('winddownDone')}
            </Animated.Text>
          )}
          <Text style={styles.reset}>{t('winddownReset')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  count: { fontSize: 18, fontFamily: FONT.bold, lineHeight: 26 },
  sub: { fontSize: 15, lineHeight: 24, color: NightPalette.dimText, marginTop: 4 },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(140,42,18,0.25)',
    marginTop: 18,
    marginBottom: 20,
    overflow: 'hidden',
  },
  fillBar: { height: 4, borderRadius: 2 },
  fillRTL: { alignSelf: 'flex-end' },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 16,
    marginBottom: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.6)',
  },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.85 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepText: { flex: 1 },
  stepTitle: { fontSize: 15, lineHeight: 23, color: NightPalette.textPrimary, fontFamily: FONT.medium },
  stepTitleDone: { opacity: 0.6 },
  stepWhy: { fontSize: 12, lineHeight: 19, color: NightPalette.dimText, marginTop: 3 },
  done: { fontSize: 15, lineHeight: 24, fontFamily: FONT.medium, textAlign: 'center', marginTop: 10 },
  reset: { fontSize: 11, lineHeight: 18, color: NightPalette.dimText, marginTop: 14, opacity: 0.8, textAlign: 'center' },
});
