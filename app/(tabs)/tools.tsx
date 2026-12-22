import { useCallback, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { StarField } from '@/components/StarField';
import { ChipRow } from '@/components/ChipRow';
import { ToolTile, type ToolKind } from '@/components/ToolTile';
import { NightPalette, FONT } from '@/constants/theme';
import { Reveal } from '@/components/Reveal';
import { allNights } from '@/lib/nightTracking';
import { recentToolRoutes } from '@/lib/recentTools';
import type { StringKey } from '@/lib/i18n';

type ToolEntry = { titleKey: StringKey; subKey: StringKey; route: string };
type Group = { kind: ToolKind; headingKey: StringKey; tools: readonly ToolEntry[] };

const GROUPS: readonly Group[] = [
  {
    kind: 'journey',
    headingKey: 'toolsGroupJourneys',
    tools: [
      { titleKey: 'toolDescentTitle', subKey: 'toolDescentSub', route: '/descent' },
      { titleKey: 'toolRescueTitle', subKey: 'toolRescueSub', route: '/rescue' },
      { titleKey: 'toolProgramTitle', subKey: 'toolProgramSub', route: '/program' },
      { titleKey: 'toolBoringTitle', subKey: 'toolBoringSub', route: '/boring' },
      { titleKey: 'toolStoriesTitle', subKey: 'toolStoriesSub', route: '/stories' },
      { titleKey: 'toolWindowTitle', subKey: 'toolWindowSub', route: '/window' },
      { titleKey: 'toolDiaryTitle', subKey: 'toolDiarySub', route: '/diary' },
      { titleKey: 'toolInsightsTitle', subKey: 'toolInsightsSub', route: '/insights' },
      { titleKey: 'toolMixerTitle', subKey: 'toolMixerNewSub', route: '/mixer' },
    ],
  },
  {
    kind: 'mind',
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
    kind: 'body',
    headingKey: 'toolsGroupBody',
    tools: [
      { titleKey: 'toolBreatheTitle', subKey: 'toolBreatheSub', route: '/breathe' },
      { titleKey: 'toolPmrTitle', subKey: 'toolPmrSub', route: '/pmr' },
      { titleKey: 'toolBodyscanTitle', subKey: 'toolBodyscanSub', route: '/bodyscan' },
      { titleKey: 'toolAutogenicTitle', subKey: 'toolAutogenicSub', route: '/autogenic' },
      { titleKey: 'toolGroundTitle', subKey: 'toolGroundSub', route: '/grounding' },
    ],
  },
  {
    kind: 'habit',
    headingKey: 'toolsGroupHabits',
    tools: [
      { titleKey: 'toolWinddownTitle', subKey: 'toolWinddownSub', route: '/winddown' },
      { titleKey: 'toolCaffeineTitle', subKey: 'toolCaffeineSub', route: '/caffeine' },
      { titleKey: 'toolBathTitle', subKey: 'toolBathSub', route: '/bath' },
    ],
  },
];

const ALL_TOOLS = GROUPS.flatMap((g) => g.tools.map((tool) => ({ ...tool, kind: g.kind })));
const ALL_ROUTES = ALL_TOOLS.map((tool) => tool.route);

type Filter = 'all' | ToolKind;

export default function ToolsScreen() {
  const { open, isLocked } = useFeatureGate();
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [recent, setRecent] = useState<string[]>([]);

  // Refresh "used recently" each time the tab comes back into view.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void allNights()
        .then((nights) => alive && setRecent(recentToolRoutes(nights, ALL_ROUTES)))
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, []),
  );

  const filterOptions = [
    { value: 'all' as Filter, label: t('toolsFilterAll') },
    ...GROUPS.map((g) => ({ value: g.kind as Filter, label: t(g.headingKey) })),
  ];
  const shownGroups = filter === 'all' ? GROUPS : GROUPS.filter((g) => g.kind === filter);
  const recentTools = recent
    .map((route) => ALL_TOOLS.find((tool) => tool.route === route))
    .filter((tool): tool is (typeof ALL_TOOLS)[number] => tool !== undefined);

  const tile = (tool: (typeof ALL_TOOLS)[number]) => (
    <ToolTile
      key={tool.route}
      kind={tool.kind}
      title={t(tool.titleKey)}
      subtitle={t(tool.subKey)}
      locked={isLocked(tool.route)}
      onPress={() => open(tool.route)}
    />
  );

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('toolsTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('toolsSub')}</Text>

          {/* What do you need right now? — narrows the grid to one kind */}
          <Text style={[styles.question, isRTL && styles.textRTL]}>{t('toolsNeedQuestion')}</Text>
          <ChipRow
            options={filterOptions}
            selected={filter}
            onSelect={setFilter}
            accent={accent}
            isRTL={isRTL}
            label={t('toolsNeedQuestion')}
          />

          {filter === 'all' && recentTools.length > 0 && (
            <Reveal index={0}>
              <Text style={[styles.groupHeading, isRTL && styles.textRTL]}>{t('toolsRecent')}</Text>
              <View style={[styles.grid, isRTL && styles.gridRTL]}>{recentTools.map(tile)}</View>
            </Reveal>
          )}

          {shownGroups.map((group, gi) => (
            <Reveal key={group.kind} index={gi + 1}>
              {filter === 'all' && (
                <Text style={[styles.groupHeading, isRTL && styles.textRTL]}>{t(group.headingKey)}</Text>
              )}
              <View style={[styles.grid, filter !== 'all' && styles.gridFiltered, isRTL && styles.gridRTL]}>
                {group.tools.map((tool) => tile({ ...tool, kind: group.kind }))}
              </View>
            </Reveal>
          ))}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 120 },
  title: { fontSize: 26, fontFamily: FONT.light, color: NightPalette.textPrimary },
  sub: { fontSize: 15, color: NightPalette.dimText, marginTop: 6, lineHeight: 24 },
  question: { fontSize: 15, fontFamily: FONT.medium, color: '#F2C9A6', marginTop: 22, marginBottom: 10, lineHeight: 22 },
  groupHeading: {
    fontSize: 13,
    fontFamily: FONT.bold,
    color: NightPalette.amber,
    marginTop: 26,
    marginBottom: 12,
    lineHeight: 20,
    opacity: 0.85,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  gridFiltered: { marginTop: 20 },
  gridRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
