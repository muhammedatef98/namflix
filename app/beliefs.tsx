import { useCallback, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { ChipRow, type ChipOption } from '@/components/ChipRow';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';
import { arNum } from '@/lib/clock';
import {
  SLEEP_BELIEFS,
  STRONG_AGREE,
  isComplete,
  loadBeliefRatings,
  saveBeliefRatings,
  strongBeliefs,
  type BeliefRatings,
} from '@/lib/sleepBeliefs';

/**
 * Sleep-belief check — rate how true each statement feels; any belief rated
 * "mostly" or higher opens its evidence-based reframe right underneath.
 */

const AGREE_KEYS = ['beliefAgree0', 'beliefAgree1', 'beliefAgree2', 'beliefAgree3', 'beliefAgree4'] as const;

export default function BeliefsScreen() {
  const { t, tc, isRTL, lang } = useLocale();
  const { accent } = useTheme();
  const ar = lang === 'ar';
  const [ratings, setRatings] = useState<BeliefRatings>({});

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadBeliefRatings().then((r) => alive && setRatings(r));
      return () => {
        alive = false;
      };
    }, []),
  );

  const rate = (id: string, value: number) => {
    const next = { ...ratings, [id]: value };
    setRatings(next);
    saveBeliefRatings(next).catch(() => undefined);
  };

  const options: ChipOption<number>[] = AGREE_KEYS.map((key, i) => ({ value: i, label: t(key) }));
  const done = Object.keys(ratings).length;
  const total = SLEEP_BELIEFS.length;
  const strong = strongBeliefs(ratings).length;
  const num = (n: number) => (ar ? arNum(String(n)) : String(n));

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('beliefsTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('beliefsSub')}</Text>
          <Text style={[styles.progress, { color: accent }, isRTL && styles.textRTL]}>
            {t('beliefsProgress').replace('{done}', num(done)).replace('{total}', num(total))}
          </Text>

          {SLEEP_BELIEFS.map((belief) => {
            const value = ratings[belief.id];
            const held = typeof value === 'number' && value >= STRONG_AGREE;
            return (
              <View key={belief.id} style={[styles.card, held && { borderColor: accent }]}>
                <Text style={[styles.statement, isRTL && styles.textRTL]}>{tc(belief.statement)}</Text>
                <ChipRow
                  options={options}
                  selected={value ?? -1}
                  onSelect={(v) => rate(belief.id, v)}
                  accent={accent}
                  isRTL={isRTL}
                  label={tc(belief.statement)}
                  variant="segmented"
                />
                {held && (
                  <Animated.View entering={FadeIn.duration(400)} style={styles.reframe}>
                    <Text style={[styles.reframeKicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.textRTL]}>
                      {t('beliefReframeLabel')}
                    </Text>
                    <Text style={[styles.reframeText, isRTL && styles.textRTL]}>{tc(belief.reframe)}</Text>
                  </Animated.View>
                )}
              </View>
            );
          })}

          {isComplete(ratings) && (
            <Animated.View entering={FadeIn} style={[styles.summary, { borderColor: accent }]}>
              <Text style={[styles.summaryText, isRTL && styles.textRTL]}>
                {strong === 0 ? t('beliefsSummaryNone') : t('beliefsSummarySome').replace('{n}', num(strong))}
              </Text>
            </Animated.View>
          )}

          <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('beliefsEvidence')}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 40 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  sub: { fontSize: 15, lineHeight: 24, color: NightPalette.dimText, marginTop: 4 },
  progress: { fontSize: 13, fontFamily: FONT.bold, marginTop: 14, marginBottom: 4 },
  card: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.6)',
    padding: 16,
  },
  statement: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: FONT.medium,
    color: NightPalette.textPrimary,
    marginBottom: 12,
  },
  reframe: {
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(140,42,18,0.35)',
  },
  reframeKicker: { fontSize: 11, fontFamily: FONT.bold, lineHeight: 17 },
  reframeText: { fontSize: 13.5, lineHeight: 22, color: '#E0B896', marginTop: 6 },
  summary: {
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1.5,
    backgroundColor: 'rgba(74,26,10,0.55)',
    padding: 18,
  },
  summaryText: { fontSize: 14, lineHeight: 23, color: NightPalette.textPrimary },
  evidence: { color: NightPalette.dimText, fontSize: 12, lineHeight: 20, marginTop: 18, fontStyle: 'italic' },
});
