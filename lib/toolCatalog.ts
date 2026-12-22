/**
 * The Tools tab's catalogue: every tool, grouped by what it helps with.
 * Plain data so tests can check it (e.g. that every tool has its own icon).
 */
import type { StringKey } from '@/lib/i18n';

export type ToolKind = 'journey' | 'habit' | 'mind' | 'body';

export type ToolEntry = { titleKey: StringKey; subKey: StringKey; route: string };
export type ToolGroup = { kind: ToolKind; headingKey: StringKey; tools: readonly ToolEntry[] };

export const GROUPS: readonly ToolGroup[] = [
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

export const ALL_TOOLS = GROUPS.flatMap((g) => g.tools.map((tool) => ({ ...tool, kind: g.kind })));
