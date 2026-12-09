import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { isValidLifetimeCode } from '@/lib/redeemCodes';
import { fetchAppConfig, DEFAULT_CONFIG, type AppConfig } from '@/lib/remoteConfig';
import {
  configurePurchases,
  hasActiveEntitlement,
  getPurchasablePlans,
  onEntitlementChange,
  refreshEntitlement,
  buyPlan as iapBuyPlan,
  restorePurchases as iapRestore,
  type PaidPlan,
  type PurchasablePlan,
  type PurchaseResult,
} from '@/lib/purchases';

const PLAN_KEY = 'namflix.plan';
/** Set when lifetime came from a redeem code (not the launch offer or a purchase). */
const VIA_CODE_KEY = 'namflix.lifetimeViaCode';

/**
 * Entitlement plans. `lifetime-free` is the launch offer (granted locally).
 * `monthly`/`yearly` are the paid App Store subscriptions — premium for those
 * comes from RevenueCat's entitlement (`storePremium`), the source of truth, so
 * it survives reinstalls and works across the user's devices.
 */
export type Plan = 'monthly' | 'yearly' | 'lifetime-free';

type PremiumValue = {
  plan: Plan | null;
  isPremium: boolean;
  loading: boolean;
  /** Admin-controlled remote config (lifetime mode + display prices). */
  config: AppConfig;
  /** Paid plans that can actually be bought now, with real StoreKit prices. */
  purchasablePlans: PurchasablePlan[];
  /** Grant the free lifetime plan (the launch offer). */
  unlockLifetimeFree: () => Promise<void>;
  /**
   * Redeem a lifetime code typed into the paywall. Returns whether the code was
   * valid; the caller owns the message, since a wrong code is a normal typo and
   * not an error worth throwing.
   */
  redeemLifetimeCode: (code: string) => Promise<boolean>;
  /** True only for people whose lifetime plan came from a redeem code. */
  lifetimeViaCode: boolean;
  /** Buy a paid App Store plan; refreshes entitlement on success. */
  purchase: (plan: PaidPlan) => Promise<PurchaseResult>;
  /** Restore a previous App Store purchase. */
  restore: () => Promise<PurchaseResult>;
  /** Clear the local entitlement (used on sign-out / testing). */
  clearPlan: () => Promise<void>;
};

const PremiumContext = createContext<PremiumValue | null>(null);

export function PremiumProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [storePremium, setStorePremium] = useState(false);
  const [purchasablePlans, setPurchasablePlans] = useState<PurchasablePlan[]>([]);
  const [lifetimeViaCode, setLifetimeViaCode] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet([PLAN_KEY, VIA_CODE_KEY])
      .then(([[, saved], [, viaCode]]) => {
        if (saved === 'monthly' || saved === 'yearly' || saved === 'lifetime-free') setPlan(saved);
        setLifetimeViaCode(saved === 'lifetime-free' && viaCode === '1');
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  // Pull the admin config once at launch; failures keep DEFAULT_CONFIG (free).
  useEffect(() => {
    fetchAppConfig().then(setConfig).catch(() => undefined);
  }, []);

  // Bring up the store SDK, then sync entitlement + real prices. There is no
  // app-level account to alias to: RevenueCat keys the entitlement to the store
  // account (Apple ID / Google account), which is what "Restore purchases"
  // reads. All calls no-op safely when IAP isn't configured (Expo Go).
  useEffect(() => {
    let cancelled = false;
    let unsubscribe: () => void = () => undefined;
    (async () => {
      const ok = await configurePurchases(); // idempotent
      if (!ok || cancelled) return;
      // Live updates: subscribing anywhere flips premium (and removes ads) at once.
      unsubscribe = onEntitlementChange((active) => {
        if (!cancelled) setStorePremium(active);
      });
      const [active, plans] = await Promise.all([hasActiveEntitlement(), getPurchasablePlans()]);
      if (cancelled) return;
      setStorePremium(active);
      setPurchasablePlans(plans);
    })();
    // Back from the Play Store redeem page (or any store screen): re-sync so a
    // freshly redeemed code unlocks premium without a restart.
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      refreshEntitlement()
        .then((on) => {
          if (on && !cancelled) setStorePremium(true);
        })
        .catch(() => undefined);
    });
    return () => {
      cancelled = true;
      unsubscribe();
      appStateSub.remove();
    };
  }, []);

  // Local grant, on device. Without an app account there is no identity to hang
  // a server-side entitlement on, so the claim lives in storage and does not
  // survive a reinstall — acceptable for a giveaway, and the same trade the
  // launch offer already makes.
  const grantLifetimeFree = useCallback(async () => {
    setPlan('lifetime-free');
    await AsyncStorage.setItem(PLAN_KEY, 'lifetime-free').catch(() => undefined);
  }, []);

  const redeemLifetimeCode = useCallback(
    async (code: string): Promise<boolean> => {
      if (!isValidLifetimeCode(code)) return false;
      await grantLifetimeFree();
      setLifetimeViaCode(true);
      await AsyncStorage.setItem(VIA_CODE_KEY, '1').catch(() => undefined);
      return true;
    },
    [grantLifetimeFree],
  );

  const purchase = useCallback(async (paid: PaidPlan): Promise<PurchaseResult> => {
    const res = await iapBuyPlan(paid);
    if (res.ok) setStorePremium(true);
    return res;
  }, []);

  const restore = useCallback(async (): Promise<PurchaseResult> => {
    const res = await iapRestore();
    if (res.ok) setStorePremium(true);
    return res;
  }, []);

  const value = useMemo<PremiumValue>(
    () => ({
      plan,
      isPremium: plan != null || storePremium,
      loading,
      config,
      purchasablePlans,
      unlockLifetimeFree: grantLifetimeFree,
      redeemLifetimeCode,
      lifetimeViaCode,
      purchase,
      restore,
      clearPlan: async () => {
        setPlan(null);
        setLifetimeViaCode(false);
        await AsyncStorage.multiRemove([PLAN_KEY, VIA_CODE_KEY]).catch(() => undefined);
      },
    }),
    [
      plan,
      storePremium,
      loading,
      config,
      purchasablePlans,
      grantLifetimeFree,
      redeemLifetimeCode,
      lifetimeViaCode,
      purchase,
      restore,
    ],
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumValue {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium must be used within PremiumProvider');
  return ctx;
}

