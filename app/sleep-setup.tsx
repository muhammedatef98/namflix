import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { NightPalette, FONT, SPACE } from '@/constants/theme';
import {
  SLEEP_SHORTCUT_ICLOUD_URL,
  openShortcutInstall,
  markSetupSeen,
  runSleepShortcut,
} from '@/lib/sleepMode';
import type { StringKey } from '@/lib/i18n';

const STEPS: readonly StringKey[] = ['sleepStep1', 'sleepStep2', 'sleepStep3'];

/**
 * First-run setup for sleep mode: three short steps to make the
 * "Namflix Sleep" shortcut that turns on Focus. Shown once; Skip also counts.
 */
export default function SleepSetupScreen() {
  const router = useRouter();
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();

  const addShortcut = () => {
    void openShortcutInstall();
  };

  const done = async () => {
    await markSetupSeen();
    router.back();
    const opened = await runSleepShortcut();
    if (!opened) router.push('/sleep-mode?status=error');
  };

  const skip = async () => {
    await markSetupSeen();
    router.back();
  };

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top', 'bottom']}>
        <View style={[styles.topRow, isRTL && styles.rowRTL]}>
          <BackButton />
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={[styles.title, isRTL && styles.rtl]} accessibilityRole="header">
            {t('sleepSetupTitle')}
          </Text>
          <Text style={[styles.intro, isRTL && styles.rtl]}>{t('sleepSetupIntro')}</Text>

          <View style={styles.steps}>
            {STEPS.map((key, i) => (
              <View key={key} style={[styles.step, isRTL && styles.rowRTL]}>
                <View style={[styles.num, { borderColor: accent }]}>
                  <Text style={[styles.numText, { color: accent }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepText, isRTL && styles.rtl]}>{t(key)}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={addShortcut}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondary, { borderColor: accent }, pressed && styles.pressed]}
          >
            <Text style={[styles.secondaryText, { color: accent }]}>
              {SLEEP_SHORTCUT_ICLOUD_URL ? t('sleepAddShortcut') : t('sleepOpenShortcuts')}
            </Text>
          </Pressable>

          <Pressable
            onPress={done}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primary, { backgroundColor: accent }, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>{t('sleepSetupDone')}</Text>
          </Pressable>

          <Pressable
            onPress={skip}
            accessibilityRole="button"
            style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
          >
            <Text style={styles.skipText}>{t('sleepSkip')}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  topRow: { paddingHorizontal: 20, paddingTop: 4, flexDirection: 'row' },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  scroll: { paddingHorizontal: 24, paddingBottom: 32 },
  title: { color: '#F2C9A6', fontSize: 28, lineHeight: 40, fontFamily: FONT.bold, marginTop: 12 },
  intro: { color: NightPalette.dimText, fontSize: 16, lineHeight: 26, marginTop: 10 },
  steps: { marginTop: 24, gap: SPACE.cardGap },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.6)',
    padding: 16,
  },
  num: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontSize: 14, lineHeight: 20, fontFamily: FONT.bold },
  stepText: { flex: 1, color: NightPalette.textPrimary, fontSize: 15, lineHeight: 24 },
  secondary: {
    marginTop: 28,
    minHeight: 50,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  secondaryText: { fontSize: 16, lineHeight: 24, fontFamily: FONT.bold },
  primary: {
    marginTop: 12,
    minHeight: 52,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primaryText: { color: NightPalette.voidBlack, fontSize: 16, lineHeight: 24, fontFamily: FONT.bold },
  skip: { marginTop: 8, minHeight: SPACE.touch, alignItems: 'center', justifyContent: 'center' },
  skipText: { color: NightPalette.dimText, fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  pressed: { opacity: 0.75 },
});
