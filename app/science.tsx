/** "The science behind the program" — what CBT-I is, why it works, sources. */
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';
import { SCIENCE_REFERENCES, SCIENCE_SECTIONS } from '@/lib/scienceContent';

export default function ScienceScreen() {
  const { t, tc, isRTL } = useLocale();
  const { accent } = useTheme();

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.kicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>{t('scienceKicker')}</Text>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('scienceTitle')}</Text>

          {SCIENCE_SECTIONS.map((s, i) => (
            <View key={i} style={styles.section}>
              <Text style={[styles.h, isRTL && styles.rtl]}>{tc(s.title)}</Text>
              <Text style={[styles.body, isRTL && styles.rtl]}>{tc(s.body)}</Text>
            </View>
          ))}

          <Text style={[styles.h, styles.refsTitle, isRTL && styles.rtl]}>{t('scienceRefs')}</Text>
          {SCIENCE_REFERENCES.map((r) => (
            <Text key={r} style={styles.ref}>
              {r}
            </Text>
          ))}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 26, paddingTop: 12, paddingBottom: 48 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  kicker: { fontSize: 11, fontFamily: FONT.bold, lineHeight: 16 },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary, marginTop: 4 },
  section: {
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.45)',
    padding: 16,
  },
  h: { color: '#F2C9A6', fontSize: 16, fontFamily: FONT.medium, lineHeight: 24, marginBottom: 8 },
  body: { color: NightPalette.textPrimary, opacity: 0.9, fontSize: 15, lineHeight: 24 },
  refsTitle: { marginTop: 28 },
  ref: { color: NightPalette.dimText, fontSize: 11.5, lineHeight: 18, marginBottom: 8, textAlign: 'left', writingDirection: 'ltr' },
});
