import { useCallback, useState } from 'react';
import { Text, View, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { ChipRow, type ChipOption } from '@/components/ChipRow';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';
import { arNum, formatClock, formatHour } from '@/lib/clock';
import { caffeineCutoff } from '@/lib/caffeine';

/** Caffeine cutoff — pick a bedtime, see the last safe cup (8 h margin). */

const STORE_KEY = 'namflix.caffeineBed';
const BED_HOURS = [21, 22, 23, 0, 1];
const MINUTES = [0, 30];

interface Bed {
  hour: number;
  minute: number;
}

export default function CaffeineScreen() {
  const { t, isRTL, lang } = useLocale();
  const { accent } = useTheme();
  const ar = lang === 'ar';
  const [bed, setBed] = useState<Bed>({ hour: 23, minute: 0 });

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      AsyncStorage.getItem(STORE_KEY)
        .then((raw) => {
          const parsed: unknown = raw ? JSON.parse(raw) : null;
          if (alive && parsed && typeof (parsed as Bed).hour === 'number') setBed(parsed as Bed);
        })
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, []),
  );

  const update = (next: Bed) => {
    setBed(next);
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const hourOpts: ChipOption<number>[] = BED_HOURS.map((h) => ({ value: h, label: formatHour(h, ar) }));
  const minuteOpts: ChipOption<number>[] = MINUTES.map((m) => {
    const raw = `:${String(m).padStart(2, '0')}`;
    return { value: m, label: ar ? arNum(raw) : raw };
  });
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
          <ChipRow
            options={hourOpts}
            selected={bed.hour}
            onSelect={(hour) => update({ ...bed, hour })}
            accent={accent}
            isRTL={isRTL}
          />
          <ChipRow
            options={minuteOpts}
            selected={bed.minute}
            onSelect={(minute) => update({ ...bed, minute })}
            accent={accent}
            isRTL={isRTL}
          />

          <View style={[styles.result, { borderColor: accent }]}>
            <Text style={[styles.kicker, !isRTL && KICKER_TRACKING]}>{t('caffeineResultLabel')}</Text>
            <Text style={[styles.time, { color: accent }]} accessibilityLiveRegion="polite">
              {formatClock(cutoff, ar)}
            </Text>
            <View style={styles.rule} />
            <Text style={[styles.why, isRTL && styles.textRTL]}>{t('caffeineWhy')}</Text>
          </View>

          <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('caffeineEvidence')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 26, paddingTop: 12, paddingBottom: 40 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  sub: { fontSize: 13, lineHeight: 21, color: NightPalette.dimText, marginTop: 4 },
  q: { fontSize: 14, fontFamily: FONT.medium, color: '#F2C9A6', marginTop: 24, marginBottom: 10, lineHeight: 22 },
  result: {
    marginTop: 26,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: 'rgba(74,26,10,0.55)',
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#C24E1A',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  kicker: {
    fontSize: 12,
    fontFamily: FONT.bold,
    color: NightPalette.dimText,
  },
  time: { fontSize: 48, lineHeight: 62, fontFamily: FONT.black, marginTop: 6 },
  rule: { alignSelf: 'stretch', height: 1, backgroundColor: 'rgba(140,42,18,0.4)', marginVertical: 16 },
  why: { fontSize: 13, lineHeight: 22, color: '#E0B896', alignSelf: 'stretch' },
  evidence: { color: NightPalette.dimText, fontSize: 12, lineHeight: 20, marginTop: 18, fontStyle: 'italic' },
});
