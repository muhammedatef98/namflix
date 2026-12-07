import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { usePremium } from '@/contexts/PremiumContext';
import { isFreeRoute } from '@/lib/freeTier';

/**
 * The single navigation gate. A route is open when the user is premium or when
 * it is part of the permanently free tier (`lib/freeTier.ts`). `open(route)`
 * navigates in those cases and otherwise sends the user to the paywall.
 * `isLocked(route)` answers the same question for padlock badges, so what a
 * card shows and what tapping it does can never disagree.
 */
export function useFeatureGate() {
  const { isPremium } = usePremium();
  const router = useRouter();

  const isUnlocked = useCallback(
    (route: string) => isPremium || isFreeRoute(route),
    [isPremium],
  );

  const isLocked = useCallback((route: string) => !isUnlocked(route), [isUnlocked]);

  const open = useCallback(
    (route: string) => {
      if (isUnlocked(route)) router.push(route as never);
      // Carry the context so the paywall can say "this one's for members"
      // instead of appearing out of nowhere.
      else router.push('/premium?source=lock_screen');
    },
    [isUnlocked, router],
  );

  return { isPremium, isUnlocked, isLocked, open };
}
