import { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { NightPalette, FONT, SPACE } from '@/constants/theme';
import { openShortcutInstall, parseStatus } from '@/lib/sleepMode';
import { SLEEP_DIM_ROUTE } from '@/hooks/useStartSleepMode';

/**
 * Where the "Namflix Sleep" shortcut (and the "Start sleep routine" Siri
 * action) send people back to — namflix://sleep-mode?status=…
 *  - ok / intent → straight on to the dim Night Screen, not back to Home.
 *  - cancel      → Home.
 *  - error       → the shortcut is not installed: open its iCloud page so it
 *                  can be added in one tap, and return Home underneath. Only
 *                  if that page cannot open: a kind note and how to turn on
 *                  Focus from Control Center instead.
 */
export default function SleepModeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ status?: string }>();
  const status = parseStatus(params.status);
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    if (status === 'ok' || status === 'intent') {
      router.replace(SLEEP_DIM_ROUTE);
      return;
    }
    if (status === 'cancel') {
      router.replace('/');
      return;
    }
    let active = true;
    void openShortcutInstall().then((opened) => {
      if (!active) return;
      if (opened) router.replace('/');
      else setShowFallback(true);
    });
    return () => {
      active = false;
    };
  }, [status, router]);

  if (!showFallback) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.fill}>
        <View style={[styles.topRow, isRTL && styles.rowRTL]}>
          <BackButton onPress={() => router.replace('/')} />
        </View>
        <View style={styles.body}>
          <Text style={[styles.title, isRTL && styles.rtl]} accessibilityRole="header">
            {t('sleepMissingTitle')}
          </Text>
          <Text style={[styles.text, isRTL && styles.rtl]}>{t('sleepMissingBody')}</Text>
          {(['sleepFallback1', 'sleepFallback2'] as const).map((key, i) => (
            <View key={key} style={[styles.step, isRTL && styles.rowRTL]}>
              <Text style={[styles.stepNum, { color: accent }]}>{i + 1}</Text>
              <Text style={[styles.stepText, isRTL && styles.rtl]}>{t(key)}</Text>
            </View>
          ))}

          <Pressable
            onPress={() => router.replace(SLEEP_DIM_ROUTE)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primary, { backgroundColor: accent }, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>{t('sleepContinueDim')}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.replace('/sleep-setup')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <Text style={[styles.linkText, { color: accent }]}>{t('sleepSetupAgain')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: NightPalette.voidBlack },
  fill: { flex: 1 },
  topRow: { paddingHorizontal: 20, paddingTop: 4, flexDirection: 'row' },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 28, paddingBottom: 40 },
  title: { color: '#F2C9A6', fontSize: 24, lineHeight: 36, fontFamily: FONT.bold },
  text: { color: NightPalette.dimText, fontSize: 16, lineHeight: 26, marginTop: 10, marginBottom: 18 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  stepNum: { fontSize: 16, lineHeight: 26, fontFamily: FONT.bold, minWidth: 16 },
  stepText: { flex: 1, color: NightPalette.textPrimary, fontSize: 16, lineHeight: 26 },
  primary: {
    marginTop: 24,
    minHeight: 52,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primaryText: { color: NightPalette.voidBlack, fontSize: 16, lineHeight: 24, fontFamily: FONT.bold },
  link: { marginTop: 8, minHeight: SPACE.touch, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  pressed: { opacity: 0.75 },
});
