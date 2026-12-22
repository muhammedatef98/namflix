import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import Svg, { Circle, Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { usePremium } from '@/contexts/PremiumContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT, WORDMARK, KICKER_TRACKING, SPACE } from '@/constants/theme';
import { Logo } from '@/components/Logo';
import { StarField } from '@/components/StarField';
import { MorningCheckIn } from '@/components/MorningCheckIn';
import { useStartSleepMode } from '@/hooks/useStartSleepMode';
import { TrackRow } from '@/components/TrackRow';
import { tracksForLang, trackById } from '@/lib/mediaLibrary';
import { getLastTrack } from '@/lib/lastSession';
import { usePlayback } from '@/contexts/PlaybackContext';
import { Chevron } from '@/components/Chevron';
import { tipForNight } from '@/lib/nightTips';
import { dayPhase, type DayPhase } from '@/lib/dayPhase';
import type { StringKey } from '@/lib/i18n';
import { NowCard } from '@/components/NowCard';
import { Reveal } from '@/components/Reveal';
import { ReminderInvite } from '@/components/ReminderInvite';
import { SleepCheckInvite } from '@/components/SleepCheckInvite';
import { WeeklySummaryCard } from '@/components/WeeklySummaryCard';
import { ProgramProgressCard } from '@/components/ProgramProgressCard';
import { PremiumBadge } from '@/components/PremiumBadge';
import { PromptSlot, type PromptItem } from '@/components/PromptSlot';

const HERO_STARS = [
  [14, 24], [82, 16], [40, 32], [68, 46], [24, 64], [90, 72], [54, 80], [10, 86],
] as const;

/** What each part of the day says at the top of Home. */
const GREETING: Record<DayPhase, StringKey> = {
  morning: 'greetMorning',
  afternoon: 'greetAfternoon',
  evening: 'greetEvening',
  night: 'greetNight',
};

/**
 * Cards that ask for something, most important first. Home shows only the
 * first one that has something to say (see PromptSlot).
 */
const PROMPTS: readonly PromptItem[] = [
  { key: 'checkin', render: (report) => <MorningCheckIn onVisibilityChange={report} /> },
  { key: 'reminder', render: (report) => <ReminderInvite onVisibilityChange={report} /> },
  { key: 'now', render: (report) => <NowCard onVisibilityChange={report} /> },
  { key: 'sleepcheck', render: (report) => <SleepCheckInvite onVisibilityChange={report} /> },
  { key: 'weekly', render: (report) => <WeeklySummaryCard onVisibilityChange={report} /> },
];

export default function HomeScreen() {
  const { accent } = useTheme();
  const { isPremium } = usePremium();
  const { open, isLocked } = useFeatureGate();
  const { lang, t, tc, isRTL } = useLocale();
  const playback = usePlayback();
  const router = useRouter();
  const startSleepMode = useStartSleepMode();

  // "Resume" — the last sound played, when nothing is playing right now.
  const [lastTrackId, setLastTrackId] = useState<string | null>(null);
  useEffect(() => {
    void getLastTrack().then(setLastTrackId);
  }, []);
  const resumeTrack = !playback.track && lastTrackId ? trackById(lastTrackId) : null;

  const sounds = tracksForLang(lang);
  const tip = tipForNight();
  const phase = dayPhase();
  const night = phase === 'night';

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Brand bar — settings sit behind one quiet icon */}
          <View style={[styles.padded, styles.header, isRTL && styles.rowRTL]}>
            <View style={[styles.brandRow, isRTL && styles.rowRTL]}>
              <Logo size={34} color={accent} />
              <Text style={styles.brand}>Namflix</Text>
            </View>
            <Pressable
              onPress={() => router.push('/settings')}
              accessibilityRole="button"
              accessibilityLabel={t('settingsLink')}
              hitSlop={8}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.accountPressed]}
            >
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="#F2C9A6" strokeWidth={1.8} strokeLinecap="round" />
                <Circle cx={16} cy={7} r={2.2} stroke="#F2C9A6" strokeWidth={1.8} fill="none" />
                <Circle cx={10} cy={17} r={2.2} stroke="#F2C9A6" strokeWidth={1.8} fill="none" />
              </Svg>
            </Pressable>
          </View>

          {/* Greeting — one big line that says what time of day it is */}
          <Reveal index={0} style={styles.padded}>
            <Text style={[styles.greeting, isRTL && styles.textRTL]}>{t(GREETING[phase])}</Text>
            {night && <Text style={[styles.greetingSub, isRTL && styles.textRTL]}>{t('nightGreeting')}</Text>}
          </Reveal>

          {/* The one main card — Your Path Tonight / طريقك الليلة */}
          <Reveal index={1} style={styles.padded}>
            <Pressable
              onPress={() => open('/descent')}
              accessibilityRole="button"
              accessibilityLabel={`${t('toolDescentTitle')}. ${t('toolDescentSub')}`}
              style={({ pressed }) => [styles.hero, pressed && styles.heroPressed]}
            >
              <LinearGradient
                colors={['#4A1A0A', '#2A0D06', '#0A0503']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroInner}
              >
                {HERO_STARS.map(([x, y], i) => (
                  <View key={i} style={[styles.heroStar, { left: `${x}%`, top: `${y}%` }]} />
                ))}
                <View style={[styles.heroContent, isRTL && styles.alignEnd]}>
                  <Text style={[styles.heroKicker, { color: accent }, isRTL && styles.textRTL]}>{t('descentQuestion')}</Text>
                  <Text style={[styles.heroTitle, isRTL && styles.textRTL]}>{t('toolDescentTitle')}</Text>
                  <Text style={[styles.heroSub, isRTL && styles.textRTL]}>{t('toolDescentSub')}</Text>
                  <View style={[styles.heroCta, isRTL && styles.rowRTL]}>
                    <Text style={[styles.heroCtaText, { backgroundColor: accent }]}>{t('descentBegin')}</Text>
                    {isLocked('/descent') ? (
                      <View style={styles.heroLock}>
                        <PremiumBadge />
                      </View>
                    ) : (
                      <Chevron color={accent} isRTL={isRTL} size={20} strokeWidth={2.4} />
                    )}
                  </View>
                </View>
              </LinearGradient>
            </Pressable>
          </Reveal>

          {/* At night: sleep mode, and the 3 a.m. rescue for anyone awake */}
          {night && (
            <Reveal index={2} style={styles.padded}>
              <Pressable
                onPress={() => void startSleepMode()}
                accessibilityRole="button"
                accessibilityLabel={`${t('sleepModeButton')}. ${t('sleepModeButtonSub')}`}
                style={({ pressed }) => [styles.sleepBtn, { borderColor: accent }, isRTL && styles.rowRTL, pressed && styles.heroPressed]}
              >
                <View style={[styles.sleepIcon, { backgroundColor: accent }]}>
                  <Svg width={18} height={18} viewBox="0 0 24 24">
                    <Path d="M19 14.5 A 8 8 0 1 1 9.5 5 A 6.5 6.5 0 0 0 19 14.5 Z" fill={NightPalette.voidBlack} />
                  </Svg>
                </View>
                <View style={styles.sleepText}>
                  <Text style={[styles.sleepTitle, isRTL && styles.textRTL]}>{t('sleepModeButton')}</Text>
                  <Text style={[styles.sleepSub, isRTL && styles.textRTL]}>{t('sleepModeButtonSub')}</Text>
                </View>
                <Chevron color={accent} isRTL={isRTL} size={18} />
              </Pressable>
              <Pressable
                onPress={() => open('/rescue')}
                accessibilityRole="button"
                accessibilityLabel={`${t('rescueEntryTitle')}. ${t('rescueEntrySub')}`}
                style={({ pressed }) => [styles.rescue, isRTL && styles.rowRTL, pressed && styles.heroPressed]}
              >
                <View style={styles.rescueMoon}>
                  <Svg width={22} height={22} viewBox="0 0 24 24">
                    <Path d="M19 14.5 A 8 8 0 1 1 9.5 5 A 6.5 6.5 0 0 0 19 14.5 Z" fill="rgba(255,110,60,0.55)" />
                  </Svg>
                </View>
                <View style={styles.rescueText}>
                  <Text style={[styles.rescueTitle, isRTL && styles.textRTL]}>{t('rescueEntryTitle')}</Text>
                  <Text style={[styles.rescueSub, isRTL && styles.textRTL]}>{t('rescueEntrySub')}</Text>
                </View>
              </Pressable>
            </Reveal>
          )}

          {/* Pick up where you left off: the last sound, and the program */}
          <Reveal index={3} style={styles.padded}>
            {resumeTrack && (
              <Pressable
                onPress={() => router.push(`/player/${resumeTrack.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${t('resumeTrack')} · ${tc(resumeTrack.title)}`}
                style={({ pressed }) => [styles.resumeCard, isRTL && styles.rowRTL, pressed && styles.heroPressed]}
              >
                <View style={[styles.resumeIcon, { backgroundColor: accent }]}>
                  <Svg width={16} height={16} viewBox="0 0 24 24">
                    <Path d="M8 5.5 L18 12 L8 18.5 Z" fill={NightPalette.voidBlack} />
                  </Svg>
                </View>
                <View style={styles.resumeText}>
                  <Text style={[styles.resumeKicker, { color: accent }, isRTL && styles.textRTL]}>{t('resumeTitle')}</Text>
                  <Text style={[styles.resumeTitleText, isRTL && styles.textRTL]}>{tc(resumeTrack.title)}</Text>
                </View>
              </Pressable>
            )}
            {!night && <ProgramProgressCard onPress={() => open('/program')} />}
          </Reveal>

          {/* One card at a time out of everything that wants your attention */}
          {!night && (
            <Reveal index={4} style={styles.padded}>
              <PromptSlot items={PROMPTS} />
            </Reveal>
          )}

          {/* Real sounds */}
          <Text style={[styles.padded, styles.section, isRTL && styles.textRTL]}>{t('secListen')}</Text>
          <TrackRow title="" tracks={sounds} />

          {/* Tip of the night — one practical habit, new each evening */}
          <Reveal index={5} style={styles.padded}>
            <View style={styles.tipCard}>
              <Text style={[styles.tipKicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.textRTL]}>{t('tipOfNight')}</Text>
              <Text style={[styles.tipText, isRTL && styles.textRTL]}>{tc(tip)}</Text>
            </View>
          </Reveal>

          {!isPremium && !night && (
            <Reveal index={6} style={styles.padded}>
              <Pressable
                onPress={() => router.push('/premium')}
                style={({ pressed }) => [styles.premiumBanner, { borderColor: accent }, pressed && styles.heroPressed]}
              >
                <View style={[styles.premiumRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.premiumBadge, { backgroundColor: accent }]}>
                    <Text style={styles.premiumBadgeText}>{t('premiumBadge')}</Text>
                  </View>
                  <Text style={[styles.premiumText, isRTL && styles.textRTL]}>{t('premiumEntry')}</Text>
                  <Chevron color={accent} isRTL={isRTL} size={18} />
                </View>
              </Pressable>
            </Reveal>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tipCard: {
    marginTop: SPACE.cardGap,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(36,17,9,0.6)',
  },
  tipKicker: { fontSize: 11.5, fontFamily: FONT.bold, lineHeight: 18, marginBottom: 6 },
  tipText: { color: NightPalette.textPrimary, fontSize: 15, lineHeight: 25, fontFamily: FONT.regular },
  scroll: { paddingTop: 12, paddingBottom: 28 },
  padded: { paddingHorizontal: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowRTL: { flexDirection: 'row-reverse' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  alignEnd: { alignItems: 'flex-end' },
  brand: {
    fontSize: 26,
    fontFamily: WORDMARK.bold,
    color: '#F2C9A6',
    lineHeight: 36,
    includeFontPadding: false,
    transform: [{ translateY: 2 }],
  },
  greeting: { marginTop: 22, marginBottom: 16, fontSize: 30, lineHeight: 42, color: '#F2C9A6', fontFamily: FONT.bold },
  greetingSub: { marginTop: -10, marginBottom: 16, fontSize: 15, lineHeight: 24, color: NightPalette.dimText },
  iconBtn: {
    width: SPACE.touch,
    height: SPACE.touch,
    borderRadius: SPACE.touch / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36,17,9,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
  },
  premiumBanner: {
    marginTop: SPACE.cardGap,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(74,26,10,0.45)',
  },
  premiumRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  premiumBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  premiumBadgeText: { color: NightPalette.voidBlack, fontSize: 10, fontFamily: FONT.bold, lineHeight: 14 },
  premiumText: { flex: 1, color: '#F2C9A6', fontSize: 15, lineHeight: 24 },

  resumeCard: {
    marginTop: SPACE.cardGap,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  resumeIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  resumeText: { flex: 1 },
  resumeKicker: { fontSize: 11, lineHeight: 16, marginBottom: 2 },
  resumeTitleText: { color: '#F2C9A6', fontSize: 16, fontFamily: FONT.medium, lineHeight: 23 },

  sleepBtn: {
    marginTop: SPACE.cardGap,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    backgroundColor: 'rgba(74,26,10,0.5)',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  sleepIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  sleepText: { flex: 1 },
  sleepTitle: { color: '#F2C9A6', fontSize: 17, fontFamily: FONT.bold, lineHeight: 26 },
  sleepSub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 2 },

  hero: {
    marginTop: SPACE.cardGap,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.45)',
  },
  heroPressed: { opacity: 0.9 },
  heroInner: { minHeight: 210, padding: 24, justifyContent: 'flex-end' },
  heroStar: { position: 'absolute', width: 2, height: 2, borderRadius: 1, backgroundColor: 'rgba(242,201,166,0.55)' },
  heroContent: {},
  heroKicker: { color: NightPalette.amber, fontSize: 12, marginBottom: 10, lineHeight: 18 },
  heroTitle: { color: '#F2C9A6', fontSize: 40, fontFamily: FONT.bold, lineHeight: 54 },
  heroSub: { color: '#D99C6E', fontSize: 15, lineHeight: 24, marginTop: 6, maxWidth: 280 },
  heroCta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20 },
  heroCtaText: {
    color: NightPalette.voidBlack,
    backgroundColor: NightPalette.amber,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 22,
    fontSize: 14,
    fontFamily: FONT.bold,
    overflow: 'hidden',
    lineHeight: 20,
  },

  rescue: {
    marginTop: SPACE.cardGap,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,110,60,0.22)',
    backgroundColor: '#050201',
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  rescueMoon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,110,60,0.07)',
  },
  rescueText: { flex: 1 },
  rescueTitle: { color: 'rgba(255,150,100,0.85)', fontSize: 15, fontFamily: FONT.medium, lineHeight: 23 },
  rescueSub: { color: 'rgba(255,110,60,0.8)', fontSize: 15, marginTop: 2, lineHeight: 24 },

  section: {
    marginTop: 28,
    marginBottom: 14,
    fontSize: 15,
    color: NightPalette.dimText,
    fontFamily: FONT.medium,
    lineHeight: 24,
  },
  heroLock: { marginHorizontal: 6 },
  accountPressed: { opacity: 0.6 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
