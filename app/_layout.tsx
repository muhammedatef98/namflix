// Must run before any screen renders so every <Text> inherits Tajawal.
import '@/lib/patchTextFont';
import { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, AppState, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Tajawal_300Light,
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
  Tajawal_800ExtraBold,
} from '@expo-google-fonts/tajawal';
import { Fraunces_500Medium, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { PremiumProvider, usePremium } from '@/contexts/PremiumContext';
import { FavoritesProvider } from '@/contexts/FavoritesContext';
import { PlaybackProvider } from '@/contexts/PlaybackContext';
import { MixerProvider } from '@/contexts/MixerContext';
import { LocaleProvider, LocaleTransition, useLocale } from '@/contexts/LocaleContext';
import { WarmthOverlay } from '@/components/WarmthOverlay';
import { WakeAlarmRunner } from '@/components/WakeAlarmRunner';
import { NotificationTapRouter } from '@/components/NotificationTapRouter';
import { SplashLogo } from '@/components/SplashLogo';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { initNotificationHandler, rescheduleReminders } from '@/lib/notifications';
import { rewordWakeAlarm } from '@/lib/wakeAlarm';
import { rewordTrialReminder } from '@/lib/trialReminder';
import { scheduleWeeklyNotice } from '@/lib/weeklyNotice';
import { reconcileDownloads } from '@/lib/offlineAudio';
import { recordAppUse } from '@/lib/rating';
import { initAnalytics } from '@/lib/analytics';
import { loadClockFormat } from '@/lib/timeFormat';
import { loadTextScale } from '@/lib/textScale';
import { loadMeteorsOn } from '@/lib/meteors';
import { loadHapticsOn } from '@/lib/haptics';
import { loadRememberedTimer } from '@/lib/timerMemory';
import { NightPalette } from '@/constants/theme';

// Foreground notification presentation + offline-download index reconcile,
// set once per app start, before any screen schedules or plays anything.
initNotificationHandler();
void reconcileDownloads();
// One launch = one use; the review prompt waits for a few of these.
void recordAppUse();
// Anonymous usage counts (off without a key, in dev, or when the person opts out).
void initAnalytics();
void loadClockFormat();
void loadTextScale();
void loadMeteorsOn();
void loadHapticsOn();
void loadRememberedTimer();

// Set once the launch offer has been shown on entry, so it never interrupts
// again on later launches.
const OFFER_SEEN_KEY = 'namflix.offerSeen';
// Mirror of app/welcome.tsx's key — kept inline so the layout doesn't import a
// screen module. First run shows the walkthrough, which then routes to the
// (skippable) paywall itself.
const WELCOME_SEEN_KEY = 'namflix.welcomeSeen';

function RootNavigator() {
  const { isPremium, loading: premiumLoading } = usePremium();
  const segments = useSegments();
  const router = useRouter();
  const firstRunHandled = useRef(false);
  const { lang, arabicStyle } = useLocale();

  // Every scheduled notification is written in the app language and Arabic
  // dialect: re-word them all whenever either changes (the daily reminders,
  // the morning wake-up and a pending trial-end reminder). Each is a no-op
  // when nothing of that kind is scheduled.
  useEffect(() => {
    void rescheduleReminders(lang, arabicStyle);
    void rewordWakeAlarm(lang, arabicStyle);
    void rewordTrialReminder(lang, arabicStyle);
    void scheduleWeeklyNotice(lang, arabicStyle);
  }, [lang, arabicStyle]);

  // The Friday summary carries this week's numbers, fixed when scheduled:
  // re-write it each time the app is left, so it includes the latest log.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') void scheduleWeeklyNotice(lang, arabicStyle);
    });
    return () => sub.remove();
  }, [lang, arabicStyle]);

  // First entry per install: show the onboarding walkthrough once, then the
  // launch offer once — both skippable, neither shown again on later launches.
  // After that the offer lives in the home banner and behind each locked
  // feature. The welcome screen marks its own flag and hands off to the paywall.
  useEffect(() => {
    if (premiumLoading || isPremium) return;
    if (firstRunHandled.current) return;
    if (segments[0] === 'premium' || segments[0] === 'welcome') return;

    firstRunHandled.current = true;
    (async () => {
      try {
        const [welcomeSeen, offerSeen] = await Promise.all([
          AsyncStorage.getItem(WELCOME_SEEN_KEY),
          AsyncStorage.getItem(OFFER_SEEN_KEY),
        ]);
        if (!welcomeSeen) {
          // Welcome → paywall is one flow; mark the offer seen so it never
          // double-shows after the walkthrough hands off to /premium.
          await AsyncStorage.setItem(OFFER_SEEN_KEY, '1');
          router.push('/welcome');
          return;
        }
        if (!offerSeen) {
          await AsyncStorage.setItem(OFFER_SEEN_KEY, '1');
          router.push('/premium');
        }
      } catch {
        // Storage unavailable — skip the first-run flow rather than loop.
      }
    })();
  }, [premiumLoading, isPremium, segments, router]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: NightPalette.voidBlack },
        animation: 'fade',
        animationDuration: 260,
      }}
    />
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Tajawal_300Light,
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
    Tajawal_800ExtraBold,
    Fraunces_500Medium,
    Fraunces_600SemiBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={NightPalette.amber} />
      </View>
    );
  }

  return <AppTree />;
}

function AppTree() {
  const [splashDone, setSplashDone] = useState(false);
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LocaleProvider>
          <PremiumProvider>
            <FavoritesProvider>
              <PlaybackProvider>
                <MixerProvider>
                  <StatusBar style="light" />
                  <LocaleTransition>
                    <RootNavigator />
                  </LocaleTransition>
                  <WarmthOverlay />
                  <WakeAlarmRunner />
                  <NotificationTapRouter />
                  {!splashDone && <SplashLogo onDone={() => setSplashDone(true)} />}
                </MixerProvider>
              </PlaybackProvider>
            </FavoritesProvider>
          </PremiumProvider>
        </LocaleProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: NightPalette.voidBlack, justifyContent: 'center' },
});
