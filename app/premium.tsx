import { useRef } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  Linking,
  KeyboardAvoidingView,
} from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { usePaywall } from '@/hooks/usePaywall';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { Logo } from '@/components/Logo';
import { TrialTimeline } from '@/components/TrialTimeline';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';

/** The value list shown above the plans — same for every tier. */
const FEATURE_KEYS = ['premiumFeat1', 'premiumFeat2', 'premiumFeat3', 'premiumFeat4'] as const;

// Apple's standard EULA — satisfies the Terms-of-Use link that auto-renewable
// subscriptions must show (Guideline 3.1.2).
const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

export default function PremiumScreen() {
  const { t, tc, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  // All purchase / redeem / restore logic and store-derived plan data
  // live in the usePaywall hook; this screen is purely presentational.
  const {
    router,
    plan,
    isPremium,
    source,
    paidPlans,
    hasTrial,
    perLabel,
    nameLabel,
    yearlySavingsPct,
    showYearlySaving,
    trialLabel,
    choosePaid,
    onRedeem,
    onRestore,
    planItems,
    timelineTrial,
  } = usePaywall();

  const scrollRef = useRef<ScrollView>(null);

  return (
    <LinearGradient colors={['#4A1A0A', NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <KeyboardAvoidingView behavior="padding" style={styles.fill}>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={styles.content}
          >
          <View style={styles.head}>
            <Logo size={52} color={accent} />
            <Text style={[styles.title, isRTL && styles.rtl]}>{t('premiumTitle')}</Text>
            <Text style={[styles.sub, isRTL && styles.rtl]}>{t('premiumSub')}</Text>
          </View>

          {/* When the paywall was reached by tapping a locked item, name why —
              it reads as a natural next step rather than an interruption. */}
          {source === 'lock_screen' && !isPremium && (
            <View style={[styles.lockBanner, { borderColor: accent }]}>
              <Text style={[styles.lockBannerText, isRTL && styles.rtl]}>{t('lockTitle')}</Text>
            </View>
          )}

          {/* The personal plan from the first-run quiz — the offer is framed as
              unlocking *their* plan. Only shown when a profile exists. */}
          {planItems.length > 0 && !isPremium && (
            <View style={[styles.planRecap, { borderColor: accent }]}>
              <Text style={[styles.planRecapKicker, { color: accent }, !isRTL && KICKER_TRACKING, isRTL && styles.rtl]}>{t('planForYou')}</Text>
              {planItems.map((item) => (
                <Text key={item.route} style={[styles.planRecapItem, isRTL && styles.rtl]}>
                  {`·  ${tc(item.title)}`}
                </Text>
              ))}
            </View>
          )}

          {/* What the price buys. Apple requires the purchase screen itself to
              describe the value delivered, not just the amount charged. */}
          <View style={styles.includes}>
            <Text style={[styles.includesTitle, isRTL && styles.rtl]}>{t('premiumIncludes')}</Text>
            {FEATURE_KEYS.map((key) => (
              <View key={key} style={[styles.featRow, isRTL && styles.rowRTL]}>
                <View style={[styles.featDot, { backgroundColor: accent }]} />
                <Text style={[styles.featText, isRTL && styles.rtl]}>{t(key)}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.evidence, isRTL && styles.rtl]}>{t('evidenceLine')}</Text>

          {plan === 'lifetime-free' && (
            <View style={[styles.activeBanner, { borderColor: accent }]}>
              <Text style={[styles.activeText, isRTL && styles.rtl]}>{t('premiumActive')}</Text>
            </View>
          )}

          {/* Paid App Store tiers — only rendered for plans the store actually
              sells, always with the real StoreKit price. */}
          {paidPlans.map(({ plan: paid, priceString, trial }) => (
            <Pressable
              key={paid}
              onPress={() => choosePaid(paid)}
              style={({ pressed }) => [styles.planCard, pressed && styles.pressed]}
            >
              <View style={[styles.planTop, isRTL && styles.rowRTL]}>
                <View style={[styles.nameWrap, isRTL && styles.rowRTL]}>
                  <Text style={[styles.planName, isRTL && styles.rtl]}>{nameLabel(paid)}</Text>
                  {paid === 'yearly' && showYearlySaving && (
                    <View style={[styles.ribbon, { backgroundColor: accent }]}>
                      <Text style={styles.ribbonText}>{`${t('savePrefix')} ${yearlySavingsPct}%`}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.priceRow, isRTL && styles.rtl]}>
                  <Text style={styles.price}>{priceString}</Text>
                  <Text style={styles.per}> {perLabel(paid)}</Text>
                </Text>
              </View>
              {/* The trial reads as a note under the billed price — never as
                  the headline number, which stays the amount actually charged. */}
              {trial && (
                <Text style={[styles.trialNote, { color: accent }, isRTL && styles.rtl]}>
                  {trialLabel(trial, priceString, paid)}
                </Text>
              )}
              {paid === 'yearly' && showYearlySaving && (
                <Text style={[styles.planNote, isRTL && styles.rtl]}>
                  {`${t('savePrefix')} ${yearlySavingsPct}% ${t('vsMonthly')}`}
                </Text>
              )}
              {paid === 'lifetime' && (
                <Text style={[styles.planNote, isRTL && styles.rtl]}>{t('planLifetimePaidNote')}</Text>
              )}
              <View style={styles.ctaGhost}>
                <Text style={[styles.ctaGhostText, { color: accent }]}>{t('planPaidCta')}</Text>
              </View>
            </Pressable>
          ))}

          {/* Trial terms as a timeline — only when the store reports a real trial. */}
          {timelineTrial && !isPremium && <TrialTimeline accent={accent} />}

          {/* Auto-renew disclosure — required next to subscription purchases. */}
          {hasTrial && (
            <Text style={[styles.disclosure, isRTL && styles.rtl]}>{t('trialDisclosure')}</Text>
          )}
          {/* Auto-renew wording applies to the subscriptions only — a Lifetime
              on its own must not carry a "renews automatically" line. */}
          {paidPlans.some((p) => p.plan !== 'lifetime') && (
            <Text style={[styles.disclosure, isRTL && styles.rtl]}>{t('subDisclosure')}</Text>
          )}

          {/* Always an explicit way out: the paywall can appear on entry, and
              nothing here is mandatory — the app is browsable without it. */}
          {router.canGoBack() && (
            <Pressable onPress={() => router.back()} hitSlop={8} style={styles.skipBtn}>
              <Text style={[styles.skipText, isRTL && styles.rtl]}>{t('notNow')}</Text>
            </Pressable>
          )}

          {/* Restore + legal links (Apple requires restore + Terms + Privacy).
              The line above it matters more than it looks: with no account, a
              reinstall gets a fresh anonymous store id and premium reads as
              locked until the subscriber taps restore. This is the only thing
              telling them why — without it a paying user thinks they were
              charged for nothing. Hidden once premium is already active. */}
          {!isPremium && (
            <Text style={[styles.restorePrompt, isRTL && styles.rtl]}>{t('restorePrompt')}</Text>
          )}
          <Pressable onPress={onRestore} hitSlop={8} style={styles.restoreBtn}>
            <Text style={[styles.restoreText, { color: accent }]}>{t('restorePurchases')}</Text>
          </Pressable>
          {/* Hidden once premium is active — nothing left to redeem. Opens
              Apple's own offer-code sheet (Play's redeem steps on Android);
              the app never reads, checks or stores a code (Guideline 3.1.1). */}
          {!isPremium && (
            <Pressable onPress={onRedeem} hitSlop={8} style={styles.redeemBtn} accessibilityRole="button">
              <Text style={styles.redeemText}>{t('redeemCode')}</Text>
            </Pressable>
          )}
          <View style={styles.legalRow}>
            <Pressable onPress={() => Linking.openURL(EULA_URL)} hitSlop={8}>
              <Text style={styles.legalLink}>{t('termsOfUse')}</Text>
            </Pressable>
            <Text style={styles.legalDot}>·</Text>
            <Pressable onPress={() => router.push('/privacy')} hitSlop={8}>
              <Text style={styles.legalLink}>{t('privacyLink')}</Text>
            </Pressable>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 36 },
  head: { alignItems: 'center', marginTop: 8, marginBottom: 22 },
  title: { fontSize: 28, fontFamily: FONT.bold, color: '#F2C9A6', lineHeight: 40, marginTop: 12 },
  sub: { fontSize: 15, lineHeight: 24, color: NightPalette.dimText, textAlign: 'center', marginTop: 8, maxWidth: 320 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  rowRTL: { flexDirection: 'row-reverse' },
  lockBanner: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 18,
    backgroundColor: 'rgba(74,26,10,0.4)',
  },
  lockBannerText: { color: '#F2C9A6', fontSize: 14, lineHeight: 21, textAlign: 'center' },

  includes: { marginBottom: 12 },
  evidence: {
    color: NightPalette.dimText,
    fontSize: 12.5,
    lineHeight: 19,
    fontStyle: 'italic',
    marginBottom: 20,
  },
  planRecap: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    backgroundColor: 'rgba(194,78,26,0.08)',
  },
  planRecapKicker: { fontSize: 12, fontFamily: FONT.bold, lineHeight: 18, marginBottom: 6 },
  planRecapItem: { color: NightPalette.textPrimary, fontSize: 15, lineHeight: 25, fontFamily: FONT.medium },
  includesTitle: {
    color: NightPalette.amber,
    fontSize: 11,
    fontFamily: FONT.bold,
    lineHeight: 16,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  featRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 9 },
  featDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 8 },
  featText: { flex: 1, color: NightPalette.textPrimary, fontSize: 13, lineHeight: 21 },

  activeBanner: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    backgroundColor: 'rgba(74,26,10,0.5)',
  },
  activeText: { color: '#F2C9A6', fontSize: 13, lineHeight: 20, textAlign: 'center' },

  planCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.6)',
    padding: 20,
    marginBottom: 16,
  },
  pressed: { opacity: 0.85 },
  planTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  planName: { color: NightPalette.textPrimary, fontSize: 18, fontFamily: FONT.medium, lineHeight: 26 },
  ribbon: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  ribbonText: { color: NightPalette.voidBlack, fontSize: 10, fontFamily: FONT.bold, lineHeight: 14 },
  priceRow: { color: NightPalette.textPrimary },
  price: { color: '#F2C9A6', fontSize: 22, fontFamily: FONT.bold },
  per: { color: NightPalette.dimText, fontSize: 13 },
  planNote: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 6 },
  nameWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  trialNote: { fontSize: 15, fontFamily: FONT.medium, lineHeight: 24, marginTop: 8 },

  ctaGhost: {
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
  },
  ctaGhostText: { fontSize: 14, fontFamily: FONT.medium, lineHeight: 20 },

  disclosure: {
    color: NightPalette.dimText,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
    marginBottom: 8,
  },
  skipBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 6 },
  skipText: { color: NightPalette.dimText, fontSize: 14, fontFamily: FONT.medium, lineHeight: 20 },
  restorePrompt: {
    marginTop: 18,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    color: NightPalette.dimText,
    paddingHorizontal: 12,
  },
  restoreBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 4 },
  redeemBtn: { alignItems: 'center', paddingVertical: 8 },
  redeemText: { fontSize: 13, lineHeight: 20, color: NightPalette.dimText },
  restoreText: { fontSize: 14, fontFamily: FONT.medium, lineHeight: 20 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 2 },
  legalLink: { color: NightPalette.dimText, fontSize: 12, lineHeight: 18, textDecorationLine: 'underline' },
  legalDot: { color: NightPalette.dimText, fontSize: 12 },
});
