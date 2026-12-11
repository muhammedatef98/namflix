import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { BedtimePicker } from '@/components/BedtimePicker';
import { ResultCard, resultCardText } from '@/components/ResultCard';
import { NightPalette, FONT } from '@/constants/theme';
import { plannerStyles } from '@/constants/plannerStyles';
import { useStoredBedtime } from '@/hooks/useStoredBedtime';
import { arNum, formatClock } from '@/lib/clock';
import { BATH_MIN_DURATION_MIN, BATH_TEMP_MAX_C, BATH_TEMP_MIN_C, bathWindow } from '@/lib/bath';

/** Warm-bath timer — the window to step in, 1–2 h before the usual bedtime. */
export default function BathScreen() {
  const { t, isRTL, lang } = useLocale();
  const { accent } = useTheme();
  const ar = lang === 'ar';
  const [bed, setBed] = useStoredBedtime();
  const win = bathWindow(bed.hour * 60 + bed.minute);

  const num = (s: string) => (ar ? arNum(s) : s);
  const range = `${formatClock(win.start, ar)} – ${formatClock(win.end, ar)}`;
  const facts = [
    {
      label: t('bathTempLabel'),
      value: t('bathTempValue')
        .replace('{min}', num(String(BATH_TEMP_MIN_C)))
        .replace('{max}', num(String(BATH_TEMP_MAX_C))),
    },
    { label: t('bathDurationLabel'), value: t('bathDurationValue').replace('{n}', num(String(BATH_MIN_DURATION_MIN))) },
  ];

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('bathTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('bathSub')}</Text>

          <Text style={[styles.q, isRTL && styles.textRTL]}>{t('caffeineQBed')}</Text>
          <BedtimePicker value={bed} onChange={setBed} accent={accent} isRTL={isRTL} ar={ar} />

          <ResultCard kicker={t('bathResultLabel')} value={range} accent={accent} isRTL={isRTL}>
            <View style={[local.facts, isRTL && local.rowRTL]}>
              {facts.map((f) => (
                <View key={f.label} style={local.fact}>
                  <Text style={local.factValue}>{f.value}</Text>
                  <Text style={local.factLabel}>{f.label}</Text>
                </View>
              ))}
            </View>
            <Text style={[resultCardText.why, local.why, isRTL && styles.textRTL]}>{t('bathWhy')}</Text>
          </ResultCard>

          <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('bathEvidence')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = plannerStyles;

const local = StyleSheet.create({
  rowRTL: { flexDirection: 'row-reverse' },
  facts: { flexDirection: 'row', alignSelf: 'stretch', gap: 10 },
  fact: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: 'rgba(36,17,9,0.6)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  factValue: { fontSize: 18, lineHeight: 26, fontFamily: FONT.bold, color: NightPalette.textPrimary },
  factLabel: { fontSize: 11, lineHeight: 17, color: NightPalette.dimText, marginTop: 2 },
  why: { marginTop: 14 },
});
