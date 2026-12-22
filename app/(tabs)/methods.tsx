import { useState } from 'react';
import { TabHeader } from '@/components/TabHeader';
import { ChipRow } from '@/components/ChipRow';
import { useTheme } from '@/contexts/ThemeContext';
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { StarField } from '@/components/StarField';
import { Chevron } from '@/components/Chevron';
import { NightPalette, FONT } from '@/constants/theme';
import { pickDaily } from '@/lib/daily';
import {
  CATEGORY_META,
  SLEEP_METHODS,
  METHOD_ORDER,
  methodsByCategory,
  routeForMethod,
  type SleepMethod,
  type MethodCategory,
} from '@/lib/sleepMethods';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function MethodCard({ method }: { method: SleepMethod }) {
  // The library itself is free to read; only the interactive tool behind a
  // method follows the gate, same as everywhere else.
  const { open: openRoute, isLocked } = useFeatureGate();
  const { t, tc, isRTL } = useLocale();
  const [open, setOpen] = useState(false);
  const route = routeForMethod(method);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((v) => !v);
  };

  return (
    <View style={styles.card}>
      <Pressable onPress={toggle} style={styles.cardHead}>
        <View style={styles.cardHeadText}>
          <Text style={[styles.methodName, isRTL && styles.textRTL]}>{tc(method.name)}</Text>
          <Text style={[styles.methodSummary, isRTL && styles.textRTL]}>{tc(method.summary)}</Text>
        </View>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>

      {open && (
        <View style={styles.body}>
          <Text style={[styles.blockLabel, isRTL && styles.textRTL]}>{t('methodHow')}</Text>
          <Text style={[styles.blockText, isRTL && styles.textRTL]}>{tc(method.how)}</Text>

          <Text style={[styles.blockLabel, styles.blockLabelSpaced, isRTL && styles.textRTL]}>
            {t('methodEvidence')}
          </Text>
          <Text style={[styles.evidenceText, isRTL && styles.textRTL]}>{tc(method.evidence)}</Text>

          {route && (
            <Pressable
              style={[styles.openBtn, styles.openBtnRow, isRTL && styles.alignSelfEnd, isRTL && styles.rowReverse]}
              onPress={() => openRoute(route)}
            >
              <Text style={styles.openBtnText}>
                {isLocked(route) ? t('methodOpenLocked') : t('methodOpen')}
              </Text>
              <Chevron color={NightPalette.voidBlack} isRTL={isRTL} size={14} strokeWidth={2.4} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

export default function MethodsScreen() {
  const { t, tc, isRTL } = useLocale();
  const todays = pickDaily(SLEEP_METHODS, new Date(), 7);
  const router = useRouter();
  const { accent } = useTheme();
  const [filter, setFilter] = useState<MethodCategory | 'all'>('all');
  const filterOptions = [
    { value: 'all' as const, label: t('toolsFilterAll') },
    ...METHOD_ORDER.map((cat) => ({ value: cat, label: tc(CATEGORY_META[cat].short) })),
  ];
  const shown = filter === 'all' ? METHOD_ORDER : METHOD_ORDER.filter((cat) => cat === filter);

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <TabHeader title={t('methodsTitle')} subtitle={t('methodsSub')} />
          <Pressable
            onPress={() => router.push('/science')}
            accessibilityRole="link"
            style={({ pressed }) => [styles.scienceLink, isRTL && styles.rowRTL, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.scienceLinkText}>{t('scienceLink')}</Text>
            <Chevron color={NightPalette.amber} isRTL={isRTL} size={14} />
          </Pressable>

          <View style={styles.filter}>
            <ChipRow
              options={filterOptions}
              selected={filter}
              onSelect={setFilter}
              accent={accent}
              isRTL={isRTL}
              label={t('methodsTitle')}
              variant="scroll"
            />
          </View>

          {/* Method of the day — a different, cited method each evening. */}
          {filter === 'all' && (
            <View style={styles.todayWrap}>
              <Text style={[styles.todayKicker, isRTL && styles.textRTL]}>{t('methodOfTheDay')}</Text>
              <MethodCard method={todays} />
            </View>
          )}

          {shown.map((cat) => {
            const meta = CATEGORY_META[cat];
            const methods = methodsByCategory(cat);
            // CBT-I is the first-line treatment, so it sits in a frame of its own.
            const featured = cat === 'cbti';
            return (
              <View key={cat} style={[styles.group, featured && [styles.featured, { borderColor: accent }]]}>
                {featured && (
                  <Text style={[styles.featuredKicker, { color: accent }, isRTL && styles.textRTL]}>
                    {t('methodsStrongest')}
                  </Text>
                )}
                <Text style={[styles.catLabel, isRTL && styles.textRTL]}>{tc(meta.label)}</Text>
                <Text style={[styles.catBlurb, isRTL && styles.textRTL]}>{tc(meta.blurb)}</Text>
                {methods.map((m) => (
                  <MethodCard key={m.id} method={m} />
                ))}
              </View>
            );
          })}

          <View style={styles.footer}>
            <Text style={[styles.footerText, isRTL && styles.textRTL]}>{t('methodsDisclaimer')}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scienceLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, marginBottom: 4 },
  scienceLinkText: { color: NightPalette.amber, fontSize: 13.5, fontFamily: FONT.medium, lineHeight: 20 },
  openBtnRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowReverse: { flexDirection: 'row-reverse' },
  fill: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 120 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  rowRTL: { flexDirection: 'row-reverse' },

  group: { marginTop: 26 },
  filter: { marginTop: 18 },
  featured: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    paddingTop: 16,
    backgroundColor: 'rgba(74,26,10,0.25)',
  },
  featuredKicker: { fontSize: 12, fontFamily: FONT.bold, lineHeight: 18, marginBottom: 4 },
  todayWrap: { marginTop: 18 },
  todayKicker: { fontSize: 12, fontFamily: FONT.bold, color: NightPalette.amber, marginBottom: 8, lineHeight: 18 },
  catLabel: { fontSize: 15, fontFamily: FONT.bold, color: NightPalette.amber,},
  catBlurb: { fontSize: 12, lineHeight: 18, color: NightPalette.dimText, marginTop: 4, marginBottom: 14 },

  card: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(36,17,9,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.28)',
    overflow: 'hidden',
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  cardHeadText: { flex: 1 },
  methodName: { fontSize: 16, fontFamily: FONT.bold, color: NightPalette.textPrimary },
  methodSummary: { fontSize: 14, lineHeight: 22, color: NightPalette.dimText, marginTop: 3 },
  chevron: { color: NightPalette.amber, fontSize: 20, width: 18, textAlign: 'center' },

  body: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 2 },
  blockLabel: { fontSize: 11, color: NightPalette.amber, textTransform: 'uppercase' },
  blockLabelSpaced: { marginTop: 16 },
  blockText: { fontSize: 15, lineHeight: 24, color: NightPalette.textPrimary, marginTop: 8 },
  evidenceText: {
    fontSize: 13.5,
    lineHeight: 22,
    color: NightPalette.dimText,
    marginTop: 8,
    fontStyle: 'italic',
  },
  openBtn: {
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: NightPalette.amber,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  alignSelfEnd: { alignSelf: 'flex-end' },
  openBtnText: { color: NightPalette.voidBlack, fontFamily: FONT.bold, fontSize: 13 },

  footer: { marginTop: 28, paddingTop: 18, borderTopWidth: 1, borderTopColor: 'rgba(140,42,18,0.2)' },
  footerText: { fontSize: 11, lineHeight: 17, color: NightPalette.dimText, fontStyle: 'italic' },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
