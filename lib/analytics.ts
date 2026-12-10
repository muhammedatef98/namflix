/**
 * Small, typed analytics wrapper over PostHog.
 *
 * What it answers: how many people finish onboarding, take the sleep check,
 * keep going night by night in the program, open the paywall and buy, and on
 * what day they stop coming back.
 *
 * Privacy rules, kept in one place:
 * - anonymous only: we never call identify(), never send a name, email,
 *   diary text, answers in detail, or health data;
 * - no session recording, no screen autocapture;
 * - nothing is sent until POSTHOG_KEY is set, and never in development;
 * - the person can turn it off in Settings (persisted, respected at launch).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import PostHog from 'posthog-react-native';

/** Public project key (write-only; safe in the app). Empty = analytics off. */
export const POSTHOG_KEY = 'phc_AjCVtkHzEGGbg7BLZjFivjrLmqpfhoquCDoVi5NUcYAP';
export const POSTHOG_HOST = 'https://us.i.posthog.com';
const OPT_OUT_KEY = 'namflix.analytics.optOut';

export type PurchaseSource = 'lock_screen' | 'paywall' | 'cap_message' | 'onboarding';
export type OnboardingExit = 'tool' | 'home' | 'premium' | 'sleepcheck' | 'skip';

export type AnalyticsEvents = {
  onboarding_finished: { exit: OnboardingExit; answered: number };
  sleepcheck_completed: { band: string; takes: number };
  program_night_done: { night: number };
  diary_logged: Record<string, never>;
  paywall_viewed: { source: string };
  paywall_opened_from_lock: { item_id: string; source: PurchaseSource };
  purchase_completed: { plan: string; source: PurchaseSource };
};

export type AnalyticsEventName = keyof AnalyticsEvents;
export type AnalyticsSink = (event: string, props: Record<string, unknown>) => void;

const devSink: AnalyticsSink = (event, props) => {
  if (__DEV__) console.log(`[analytics] ${event}`, props);
};

let sink: AnalyticsSink = devSink;
let client: PostHog | null = null;

export function setAnalyticsSink(next: AnalyticsSink | null): void {
  sink = next ?? devSink;
}

export function track<E extends AnalyticsEventName>(event: E, props: AnalyticsEvents[E]): void {
  try {
    sink(event, props as Record<string, unknown>);
  } catch {
    // Analytics must never break the app.
  }
}

export async function isAnalyticsEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(OPT_OUT_KEY)) !== '1';
  } catch {
    return true;
  }
}

/** Settings switch. Stops (or resumes) sending right away and remembers it. */
export async function setAnalyticsEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(OPT_OUT_KEY, enabled ? '0' : '1').catch(() => undefined);
  if (!client) return;
  try {
    if (enabled) await client.optIn();
    else await client.optOut();
  } catch {
    // ignore
  }
}

/** Call once at launch. A no-op without a key, in development, or when opted out. */
export async function initAnalytics(): Promise<void> {
  if (client || !POSTHOG_KEY || __DEV__) return;
  try {
    const enabled = await isAnalyticsEnabled();
    client = new PostHog(POSTHOG_KEY, {
      host: POSTHOG_HOST,
      captureAppLifecycleEvents: true,
      enableSessionReplay: false,
      personProfiles: 'identified_only',
      defaultOptIn: enabled,
    });
    if (!enabled) await client.optOut();
    setAnalyticsSink((event, props) => client?.capture(event, props as Record<string, string | number | boolean>));
  } catch {
    client = null;
  }
}
