import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { usePremium } from '@/contexts/PremiumContext';
import { type PaidPlan, type FreeTrial, canRedeemInApp, redeemOfferCode } from '@/lib/purchases';
import { track, type PurchaseSource } from '@/lib/analytics';
import { scheduleTrialReminder } from '@/lib/trialReminder';
import { loadProfile, recommendPlan, type PlanItem } from '@/lib/onboarding';

/**
 * All paywall container logic — purchase, redeem, restore, and the
 * store-derived plan data — lifted out of the premium screen so the screen is
 * purely presentational. Every unlock goes through the store: purchases,
 * restores, and offer codes redeemed in Apple's own sheet (Guideline 3.1.1).
 */

const TRIAL_UNIT_KEYS = {
  day: ['trialUnitDay1', 'trialUnitDay'],
  week: ['trialUnitWeek1', 'trialUnitWeek'],
  month: ['trialUnitMonth1', 'trialUnitMonth'],
  year: ['trialUnitYear1', 'trialUnitYear'],
} as const;

export function usePaywall() {
  const router = useRouter();
  const { t, lang, arabicStyle } = useLocale();
  const {
    plan,
    isPremium,
    config,
    purchasablePlans,
    purchase,
    restore,
  } = usePremium();

  const params = useLocalSearchParams<{ source?: string }>();
  const source: PurchaseSource =
    params.source === 'lock_screen' || params.source === 'cap_message' || params.source === 'onboarding'
      ? params.source
      : 'paywall';

  // The personal plan from the first-run quiz, recapped on the paywall so the
  // offer reads as "unlock your plan" rather than a generic upsell.
  const [planItems, setPlanItems] = useState<PlanItem[]>([]);
  useEffect(() => {
    void loadProfile().then((p) => setPlanItems(p ? recommendPlan(p) : []));
  }, []);

  const lifetimeMode = config.lifetimeMode;

  const paidPlans = purchasablePlans.filter((p) => p.plan !== 'lifetime' || lifetimeMode === 'paid');
  const hasTrial = purchasablePlans.some((p) => p.trial != null);

  const perLabel = useCallback(
    (p: PaidPlan) => (p === 'lifetime' ? '' : p === 'yearly' ? t('perYear') : t('perMonth')),
    [t],
  );
  const nameLabel = useCallback(
    (p: PaidPlan) => (p === 'lifetime' ? t('planLifetime') : p === 'yearly' ? t('planYearly') : t('planMonthly')),
    [t],
  );

  const monthlyPrice = purchasablePlans.find((p) => p.plan === 'monthly')?.price;
  const yearlyPrice = purchasablePlans.find((p) => p.plan === 'yearly')?.price;
  const yearlySavingsPct =
    monthlyPrice != null && yearlyPrice != null && monthlyPrice > 0 && yearlyPrice < monthlyPrice * 12
      ? Math.round((1 - yearlyPrice / (monthlyPrice * 12)) * 100)
      : null;
  const showYearlySaving = yearlySavingsPct !== null && yearlySavingsPct > 0;

  const trialLabel = useCallback(
    (trial: FreeTrial, priceString: string, paid: PaidPlan) => {
      const [one, many] = TRIAL_UNIT_KEYS[trial.unit];
      const unit = t(trial.count === 1 ? one : many);
      return `${trial.count} ${unit} ${t('trialThen')} ${priceString}${perLabel(paid)}`;
    },
    [t, perLabel],
  );

  useEffect(() => {
    track('paywall_viewed', { source });
  }, [source]);

  const choosePaid = useCallback(
    async (paid: PaidPlan) => {
      const res = await purchase(paid);
      if (res.ok) {
        track('purchase_completed', { plan: paid, source });
        // Keep the timeline's promise: remind before the trial converts.
        const trial = purchasablePlans.find((p) => p.plan === paid)?.trial;
        if (trial) void scheduleTrialReminder(trial, lang, arabicStyle);
        router.back();
        return;
      }
      if (res.reason === 'cancelled') return;
      Alert.alert(t('premiumTitle'), t('purchaseFailed'));
    },
    [purchase, purchasablePlans, lang, arabicStyle, source, router, t],
  );

  // Apple's sheet completes the redemption itself (at the offer's price, often
  // free); the app never sees, checks or stores the code. RevenueCat's store
  // observer picks the transaction up, and we re-read the entitlement after.
  const onRedeem = useCallback(async () => {
    if (!canRedeemInApp()) {
      Alert.alert(t('redeemCode'), t('redeemAndroid'));
      return;
    }
    const res = await redeemOfferCode();
    if (res.ok) {
      Alert.alert(t('redeemCode'), t('redeemDone'));
      await restore();
      router.back();
      return;
    }
    if (res.reason === 'unavailable') return;
    Alert.alert(t('redeemCode'), t('redeemNone'));
  }, [restore, router, t]);

  const onRestore = useCallback(async () => {
    const res = await restore();
    if (res.ok) {
      router.back();
      return;
    }
    Alert.alert(t('premiumTitle'), t('restoreNone'));
  }, [restore, router, t]);

  // The trial the timeline describes: the first subscription that carries one.
  const timelineTrial = purchasablePlans.find((p) => p.trial != null)?.trial ?? null;

  return {
    router,
    planItems,
    timelineTrial,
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
  };
}
