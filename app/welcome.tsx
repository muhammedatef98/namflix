import { useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Logo } from '@/components/Logo';
import { StarField } from '@/components/StarField';
import { NightPalette, FONT } from '@/constants/theme';
import type { StringKey } from '@/lib/i18n';

// Set once the first-run walkthrough has been seen, so it never shows again.
export const WELCOME_SEEN_KEY = 'namflix.welcomeSeen';

type Panel = { titleKey: StringKey; bodyKey: StringKey; showLogo?: boolean };

const PANELS: Panel[] = [
  { titleKey: 'welcomeTitle1', bodyKey: 'welcomeBody1', showLogo: true },
  { titleKey: 'welcomeTitle2', bodyKey: 'welcomeBody2' },
  { titleKey: 'welcomeTitle3', bodyKey: 'welcomeBody3' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const { width } = useWindowDimensions();
  const scroller = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);

  const isLast = page === PANELS.length - 1;

  // Mark the walkthrough as seen, then hand off to the paywall (which is itself
  // skippable) so a first run flows value → offer → app.
  const finish = () => {
    AsyncStorage.setItem(WELCOME_SEEN_KEY, '1').catch(() => undefined);
    router.replace('/premium');
  };

  const next = () => {
    Haptics.selectionAsync().catch(() => undefined);
    if (isLast) {
      finish();
      return;
    }
    scroller.current?.scrollTo({ x: (page + 1) * width, animated: true });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== page) setPage(i);
  };

  return (
    <LinearGradient colors={['#4A1A0A', NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill}>
        <View style={[styles.skipRow, isRTL && styles.rowRTL]}>
          <Pressable onPress={finish} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('welcomeSkip')}>
            <Text style={styles.skip}>{t('welcomeSkip')}</Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          style={styles.fill}
          // RTL readers expect the walkthrough to advance right-to-left.
          {...(isRTL ? { inverted: true } : {})}
        >
          {PANELS.map((p) => (
            <View key={p.titleKey} style={[styles.panel, { width }]}>
              {p.showLogo && <Logo size={72} color={accent} />}
              <Text style={[styles.title, isRTL && styles.rtl]}>{t(p.titleKey)}</Text>
              <Text style={[styles.body, isRTL && styles.rtl]}>{t(p.bodyKey)}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {PANELS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: i === page ? accent : 'rgba(242,201,166,0.25)' },
                  i === page && styles.dotActive,
                ]}
              />
            ))}
          </View>

          <Pressable
            onPress={next}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, { backgroundColor: accent }, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>{isLast ? t('welcomeStart') : t('welcomeNext')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  skipRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 24, paddingTop: 8 },
  skip: { color: NightPalette.dimText, fontSize: 14, fontFamily: FONT.medium, lineHeight: 20, padding: 6 },
  panel: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36, gap: 18 },
  title: { color: '#F2C9A6', fontSize: 28, fontFamily: FONT.bold, lineHeight: 40, textAlign: 'center' },
  body: { color: NightPalette.textPrimary, fontSize: 16, lineHeight: 26, textAlign: 'center', maxWidth: 340, opacity: 0.9 },
  footer: { paddingHorizontal: 28, paddingBottom: 12, gap: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotActive: { width: 22 },
  cta: { borderRadius: 999, paddingVertical: 16, alignItems: 'center' },
  ctaText: { color: NightPalette.voidBlack, fontSize: 16, fontFamily: FONT.bold, lineHeight: 22 },
  pressed: { opacity: 0.85 },
});
