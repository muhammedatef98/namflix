import { ScrollView } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { BedtimePicker } from '@/components/BedtimePicker';
import { ResultCard, resultCardText } from '@/components/ResultCard';
import { NightPalette } from '@/constants/theme';
import { plannerStyles } from '@/constants/plannerStyles';
import { useStoredBedtime } from '@/hooks/useStoredBedtime';
import { formatClock } from '@/lib/clock';
import { caffeineCutoff } from '@/lib/caffeine';

/** Caffeine cutoff — pick a bedtime, see the last safe cup (8 h margin). */
export default function CaffeineScreen() {
  const { t, isRTL, lang } = useLocale();
  const { accent } = useTheme();
  const ar = lang === 'ar';
  const [bed, setBed] = useStoredBedtime();
  const cutoff = caffeineCutoff(bed.hour * 60 + bed.minute);

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('caffeineTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('caffeineSub')}</Text>

          <Text style={[styles.q, isRTL && styles.textRTL]}>{t('caffeineQBed')}</Text>
          <BedtimePicker value={bed} onChange={setBed} accent={accent} isRTL={isRTL} ar={ar} />

          <ResultCard kicker={t('caffeineResultLabel')} value={formatClock(cutoff, ar)} accent={accent} isRTL={isRTL}>
            <Text style={[resultCardText.why, isRTL && styles.textRTL]}>{t('caffeineWhy')}</Text>
          </ResultCard>

          <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('caffeineEvidence')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = plannerStyles;
