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
import { ToolTile } from '@/components/ToolTile';
import { GROUPS, ALL_TOOLS, type ToolKind } from '@/lib/toolCatalog';
import { NightPalette, FONT } from '@/constants/theme';
import { Reveal } from '@/components/Reveal';
import { TabHeader } from '@/components/TabHeader';
import { allNights } from '@/lib/nightTracking';
import { recentToolRoutes } from '@/lib/recentTools';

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
      route={tool.route}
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
          <TabHeader title={t('toolsTitle')} subtitle={t('toolsSub')} />

          {/* What do you need right now? — narrows the grid to one kind */}
          <Text style={[styles.question, isRTL && styles.textRTL]}>{t('toolsNeedQuestion')}</Text>
          <ChipRow
            options={filterOptions}
            selected={filter}
            onSelect={setFilter}
            accent={accent}
            isRTL={isRTL}
            label={t('toolsNeedQuestion')}
            variant="scroll"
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
