import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import { Text } from '@/components/AppText';
import Slider from '@react-native-community/slider';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, THEMES } from '@/contexts/ThemeContext';
import { usePremium } from '@/contexts/PremiumContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT, WORDMARK, KICKER_TRACKING, SPACE } from '@/constants/theme';
import { Logo } from '@/components/Logo';
import { StarField } from '@/components/StarField';
import { SoundscapeCard } from '@/components/SoundscapeCard';
import { MorningCheckIn } from '@/components/MorningCheckIn';
import { LanguagePill } from '@/components/LanguageToggle';
import { useStartSleepMode } from '@/hooks/useStartSleepMode';
import { TrackRow } from '@/components/TrackRow';
import { tracksForLang, trackById } from '@/lib/mediaLibrary';
import { getLastTrack } from '@/lib/lastSession';
import { usePlayback } from '@/contexts/PlaybackContext';
import { SUPPORT_EMAIL } from '@/lib/support';
import { INSTAGRAM_URL } from '@/lib/links';
import { Chevron } from '@/components/Chevron';
import { isNightTime, tipForNight } from '@/lib/nightTips';
import { NowCard } from '@/components/NowCard';
import { Reveal } from '@/components/Reveal';
import { ReminderInvite } from '@/components/ReminderInvite';
import { SleepCheckInvite } from '@/components/SleepCheckInvite';
import { WeeklySummaryCard } from '@/components/WeeklySummaryCard';
import { ProgramProgressCard } from '@/components/ProgramProgressCard';
import { PremiumBadge } from '@/components/PremiumBadge';

const HERO_STARS = [
  [14, 24], [82, 16], [40, 32], [68, 46], [24, 64], [90, 72], [54, 80], [10, 86],
] as const;

export default function HomeScreen() {
  const { intensity, setIntensity, accent, theme, setThemeId } = useTheme();
  const { isPremium, lifetimeViaCode } = usePremium();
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
  const resumeTrack =
    !playback.track && lastTrackId ? trackById(lastTrackId) : null;
  // The tip jar is for people who got Namflix free for life with a code — a
  // way to give back. Nobody else sees it.
  const showSupport = lifetimeViaCode;

  const lockProps = (route: string) => ({
    locked: isLocked(route),
    onPress: () => open(route),
  });

  const sounds = tracksForLang(lang);

  // Bedtime layout: after 9 p.m. the home screen shows only what helps you
  // sleep right now; everything else sits behind one quiet "show everything".
  const [showAll, setShowAll] = useState(false);
  const compact = isNightTime() && !showAll;
  const tip = tipForNight();

  // Support contact — the same address the App Store / Play listings publish.
  const openSupportMail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Namflix`).catch(() =>
      Alert.alert(t('contactSupport'), t('contactFailed')),
    );
  };

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Brand bar */}
          <View style={[styles.padded, styles.header, isRTL && styles.rowRTL]}>
            <View style={[styles.brandRow, isRTL && styles.rowRTL]}>
              <Logo size={38} color={accent} />
              <Text style={styles.brand}>Namflix</Text>
            </View>
            <View style={[styles.headerRight, isRTL && styles.rowRTL]}>
              <LanguagePill />
            </View>
          </View>

          <Reveal index={0}>
            <Text style={[styles.padded, styles.intro, isRTL && styles.textRTL]}>
              {compact ? t('nightGreeting') : t('homeIntro')}
            </Text>
          </Reveal>

          {/* Resume — pick up the last sound when nothing is playing */}
          {resumeTrack && (
            <Reveal index={1} style={styles.padded}>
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
            </Reveal>
          )}

          {/* Right now — one step that fits the time of day */}
          {!compact && (
            <Reveal index={2} style={styles.padded}>
              <NowCard />
              <ReminderInvite />
            </Reveal>
          )}

          {/* Morning check-in — the one question that powers the personal map */}
          {!compact && (
            <View style={styles.padded}>
              <MorningCheckIn />
            </View>
          )}

          {/* The 14-night program: where you are, and your run of nights */}
          {!compact && (
            <Reveal index={3} style={styles.padded}>
              <SleepCheckInvite />
              <WeeklySummaryCard />
              <ProgramProgressCard onPress={() => open('/program')} />
            </Reveal>
          )}

          {/* Sleep mode — a Shortcut turns on Focus, then the dim screen */}
          <Reveal index={4} style={styles.padded}>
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
          </Reveal>

          {/* Hero — Your Path Tonight / مسارك الليلة */}
          <Reveal index={4} style={styles.padded}>
            <Pressable
              onPress={() => open('/descent')}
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
                    {/* Say up front that this one is premium, instead of
                        letting the tap be the way people find out. */}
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

          {!isPremium && !compact && (
            <Reveal index={5} style={styles.padded}>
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


          {/* Night Rescue — the 3 a.m. mode, the app's signature differentiator */}
          <Reveal index={6} style={styles.padded}>
            <Pressable
              onPress={() => open('/rescue')}
              style={({ pressed }) => [styles.rescue, isRTL && styles.rowRTL, pressed && styles.heroPressed]}
            >
              <View style={styles.rescueMoon}>
                <Svg width={22} height={22} viewBox="0 0 24 24">
                  <Path
                    d="M19 14.5 A 8 8 0 1 1 9.5 5 A 6.5 6.5 0 0 0 19 14.5 Z"
                    fill="rgba(255,110,60,0.55)"
                  />
                </Svg>
              </View>
              <View style={styles.rescueText}>
                <Text style={[styles.rescueTitle, isRTL && styles.textRTL]}>{t('rescueEntryTitle')}</Text>
                <Text style={[styles.rescueSub, isRTL && styles.textRTL]}>{t('rescueEntrySub')}</Text>
              </View>
            </Pressable>
          </Reveal>

          {/* Tip of the night — one practical habit, new each evening */}
          <Reveal index={7} style={styles.padded}>
            <View style={styles.tipCard}>
              <Text style={[styles.tipKicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.textRTL]}>{t('tipOfNight')}</Text>
              <Text style={[styles.tipText, isRTL && styles.textRTL]}>{tc(tip)}</Text>
            </View>
          </Reveal>

          {/* Real sounds stay visible at night — they are what people reach for. */}
          {compact && (
            <>
              <Text style={[styles.padded, styles.section, isRTL && styles.textRTL]}>{t('secListen')}</Text>
              <TrackRow title="" tracks={sounds} />
              <Pressable
                onPress={() => setShowAll(true)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.showAll, pressed && styles.accountPressed]}
              >
                <Text style={styles.showAllText}>{t('nightMore')}</Text>
              </Pressable>
            </>
          )}

          {!compact && (
          <>
          {/* Real sounds */}
          <Text style={[styles.padded, styles.section, isRTL && styles.textRTL]}>{t('secListen')}</Text>
          <TrackRow title="" tracks={sounds} />

          {/* Quick tools */}
          <Text style={[styles.padded, styles.section, isRTL && styles.textRTL]}>{t('secTonight')}</Text>
          <View style={styles.padded}>
            {/* Night Screen is free for everyone (lib/freeTier.ts) */}
            <SoundscapeCard
              {...lockProps('/night')}
              title={t('nightEntry')}
              subtitle={t('nightEntrySub')}
            />
            <SoundscapeCard
              accent
              {...lockProps('/boring')}
              title={t('toolBoringTitle')}
              subtitle={t('toolBoringSub')}
            />
            <SoundscapeCard
              {...lockProps('/breathe')}
              title={t('toolBreatheTitle')}
              subtitle={t('toolBreatheSub')}
            />
            <SoundscapeCard
              {...lockProps('/worry')}
              title={t('toolWorryTitle')}
              subtitle={t('toolWorrySub')}
            />
            <SoundscapeCard
              {...lockProps('/insights')}
              title={t('toolInsightsTitle')}
              subtitle={t('toolInsightsSub')}
            />
          </View>

          {/* Screen warmth — actually tints the whole app */}
          <View style={[styles.padded, styles.warmth]}>
            <Text style={[styles.label, isRTL && styles.textRTL]}>{t('screenWarmth')}</Text>
            <Slider
              value={intensity}
              onValueChange={setIntensity}
              minimumTrackTintColor={accent}
              maximumTrackTintColor={NightPalette.surface}
              thumbTintColor={accent}
            />
          </View>

          {/* Comfort theme — every option is warm & low-blue */}
          <View style={[styles.padded, styles.warmth]}>
            <Text style={[styles.label, isRTL && styles.textRTL]}>{t('themeColour')}</Text>
            <View style={[styles.themeRow, isRTL && styles.rowRTL]}>
              {THEMES.map((th) => {
                const on = th.id === theme.id;
                return (
                  <Pressable
                    key={th.id}
                    onPress={() => setThemeId(th.id)}
                    style={[styles.themeChip, on && styles.themeChipOn, isRTL && styles.rowRTL]}
                  >
                    <View style={[styles.themeDot, { backgroundColor: th.accent }]} />
                    <Text style={[styles.themeLabel, on && styles.themeLabelOn]}>{tc(th.label)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Support — a voluntary tip, never a gate. Only shown to people on
              the free / free-Lifetime side; paying subscribers already fund it
              and are not asked twice. */}
          {showSupport && (
            <View style={[styles.padded, styles.supportArea]}>
              <Text style={[styles.label, isRTL && styles.textRTL]}>{t('supportSection')}</Text>
              <SoundscapeCard
                title={t('supportCardTitle')}
                subtitle={t('supportCardSub')}
                onPress={() => router.push('/support')}
              />
            </View>
          )}

          {/* Namflix keeps no accounts, so there is nothing here to delete or
              sign out of — just the two links every store listing needs. */}
          <View style={[styles.padded, styles.accountArea]}>
            <View style={[styles.accountRow, isRTL && styles.rowRTL]}>
              <Pressable
                onPress={() => router.push('/settings')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.accountBtn, pressed && styles.accountPressed]}
              >
                <Text style={styles.accountText}>{t('settingsLink')}</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/privacy')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.accountBtn, pressed && styles.accountPressed]}
              >
                <Text style={styles.accountText}>{t('privacyLink')}</Text>
              </Pressable>
              <Pressable
                onPress={openSupportMail}
                accessibilityRole="button"
                style={({ pressed }) => [styles.accountBtn, pressed && styles.accountPressed]}
              >
                <Text style={styles.accountText}>{t('contactSupport')}</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(INSTAGRAM_URL).catch(() => undefined)}
                accessibilityRole="link"
                style={({ pressed }) => [styles.accountBtn, pressed && styles.accountPressed]}
              >
                <Text style={styles.accountText}>{t('instagramLink')}</Text>
              </Pressable>
            </View>
          </View>

          {/* Health disclaimer — the app cites sleep science, so the "this is
              not medical care, see a clinician" reminder stays visible. */}
          <Text style={[styles.padded, styles.disclaimer, isRTL && styles.textRTL]}>
            {t('medicalDisclaimer')}
          </Text>
          </>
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
  showAll: { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 22, marginTop: 18, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(194,78,26,0.3)' },
  showAllText: { color: NightPalette.dimText, fontSize: 15, fontFamily: FONT.medium, lineHeight: 22 },
  scroll: { paddingTop: 12, paddingBottom: 28 },
  padded: { paddingHorizontal: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowRTL: { flexDirection: 'row-reverse' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  alignEnd: { alignItems: 'flex-end' },
  brand: {
    fontSize: 26,
    fontFamily: WORDMARK.bold,
    color: '#F2C9A6',
    lineHeight: 36,
    includeFontPadding: false,
    transform: [{ translateY: 2 }],
  },
  exitBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36,17,9,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
  },
  exitPressed: { opacity: 0.6 },
  intro: { marginTop: 18, marginBottom: 18, fontSize: 16, lineHeight: 26, color: NightPalette.dimText },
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
  premiumArrow: { fontSize: 18 },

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
  heroArrow: { color: NightPalette.amber, fontSize: 20 },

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
  warmth: { marginTop: 8 },
  label: { fontSize: 14, color: NightPalette.dimText, marginBottom: 8, lineHeight: 22 },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  themeChip: {
    minHeight: SPACE.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
  },
  themeChipOn: { borderColor: NightPalette.amber, backgroundColor: 'rgba(74,26,10,0.6)' },
  themeDot: { width: 16, height: 16, borderRadius: 8 },
  themeLabel: { color: NightPalette.dimText, fontSize: 14, lineHeight: 20 },
  themeLabelOn: { color: '#F2C9A6', fontFamily: FONT.medium },
  supportArea: { marginTop: 26 },
  heroLock: { marginHorizontal: 6 },
  disclaimer: { marginTop: 22, color: NightPalette.dimText, fontSize: 13, lineHeight: 21 },
  accountArea: { marginTop: 26 },
  accountRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  accountBtn: {
    minHeight: SPACE.touch,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
  },
  dangerBtn: { borderColor: 'rgba(180,50,40,0.5)' },
  accountPressed: { opacity: 0.6 },
  accountText: { color: NightPalette.dimText, fontSize: 15, lineHeight: 22 },
  dangerText: { color: '#D96A5A', fontSize: 13, lineHeight: 20 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
