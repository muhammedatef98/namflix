import { ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/LocaleContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { SoundscapeCard } from '@/components/SoundscapeCard';
import { StarField } from '@/components/StarField';
import { NightPalette, FONT } from '@/constants/theme';
import { Reveal } from '@/components/Reveal';

type ToolEntry = { titleKey: string; subKey: string; route: string; accent?: boolean };

const GROUPS: { headingKey: string; tools: ToolEntry[] }[] = [
  {
    headingKey: 'toolsGroupJourneys',
    tools: [
      { titleKey: 'toolDescentTitle', subKey: 'toolDescentSub', route: '/descent', accent: true },
      { titleKey: 'toolRescueTitle', subKey: 'toolRescueSub', route: '/rescue', accent: true },
      { titleKey: 'toolProgramTitle', subKey: 'toolProgramSub', route: '/program', accent: true },
      { titleKey: 'toolBoringTitle', subKey: 'toolBoringSub', route: '/boring', accent: true },
      { titleKey: 'toolStoriesTitle', subKey: 'toolStoriesSub', route: '/stories', accent: true },
      { titleKey: 'toolWindowTitle', subKey: 'toolWindowSub', route: '/window' },
      { titleKey: 'toolDiaryTitle', subKey: 'toolDiarySub', route: '/diary' },
      { titleKey: 'toolInsightsTitle', subKey: 'toolInsightsSub', route: '/insights' },
      { titleKey: 'toolMixerTitle', subKey: 'toolMixerNewSub', route: '/mixer' },
    ],
  },
  {
    headingKey: 'toolsGroupHabits',
    tools: [
      { titleKey: 'toolWinddownTitle', subKey: 'toolWinddownSub', route: '/winddown' },
      { titleKey: 'toolCaffeineTitle', subKey: 'toolCaffeineSub', route: '/caffeine' },
      { titleKey: 'toolBathTitle', subKey: 'toolBathSub', route: '/bath' },
    ],
  },
  {
    headingKey: 'toolsGroupMind',
    tools: [
      { titleKey: 'toolBeliefsTitle', subKey: 'toolBeliefsSub', route: '/beliefs' },
      { titleKey: 'toolShuffleTitle', subKey: 'toolShuffleSub', route: '/shuffle' },
      { titleKey: 'toolImageryTitle', subKey: 'toolImagerySub', route: '/imagery' },
      { titleKey: 'toolParadoxTitle', subKey: 'toolParadoxSub', route: '/paradox' },
      { titleKey: 'toolCountTitle', subKey: 'toolCountSub', route: '/count' },
      { titleKey: 'toolSuppressTitle', subKey: 'toolSuppressSub', route: '/suppress' },
      { titleKey: 'toolWorryTitle', subKey: 'toolWorrySub', route: '/worry' },
      { titleKey: 'toolTodoTitle', subKey: 'toolTodoSub', route: '/todo' },
    ],
  },
  {
    headingKey: 'toolsGroupBody',
    tools: [
      { titleKey: 'toolBreatheTitle', subKey: 'toolBreatheSub', route: '/breathe' },
      { titleKey: 'toolPmrTitle', subKey: 'toolPmrSub', route: '/pmr' },
      { titleKey: 'toolBodyscanTitle', subKey: 'toolBodyscanSub', route: '/bodyscan' },
      { titleKey: 'toolAutogenicTitle', subKey: 'toolAutogenicSub', route: '/autogenic' },
      { titleKey: 'toolGroundTitle', subKey: 'toolGroundSub', route: '/grounding' },
    ],
  },
];

export default function ToolsScreen() {
  const { open, isLocked } = useFeatureGate();
  const { t, isRTL } = useLocale();

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('toolsTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('toolsSub')}</Text>

          {GROUPS.map((group, gi) => (
            <Reveal key={group.headingKey} index={gi}>
              <Text style={[styles.groupHeading, isRTL && styles.textRTL]}>
                {t(group.headingKey as never)}
              </Text>
              {group.tools.map((tool) => (
                <SoundscapeCard
                  key={tool.route}
                  accent={tool.accent}
                  title={t(tool.titleKey as never)}
                  subtitle={t(tool.subKey as never)}
                  locked={isLocked(tool.route)}
                  onPress={() => open(tool.route)}
                />
              ))}
            </Reveal>
          ))}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24 },
  title: { fontSize: 26, fontFamily: FONT.light, color: NightPalette.textPrimary },
  sub: { fontSize: 15, color: NightPalette.dimText, marginTop: 6, marginBottom: 10, lineHeight: 24},
  groupHeading: {
    fontSize: 13,
    fontFamily: FONT.bold,
    color: NightPalette.amber,
    marginTop: 14,
    marginBottom: 12,
    lineHeight: 20,
    textTransform: 'uppercase',
    opacity: 0.85,
  },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
