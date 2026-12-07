/**
 * Minimal, typed analytics wrapper. Namflix had no analytics, so this ships
 * with NO network sink: events are only logged in development. Plug a real
 * provider in one place with `setAnalyticsSink()` (and update the privacy
 * policy / store data-safety forms when you do).
 *
 * These events exist to understand paywall and subscription conversion.
 */

export type PurchaseSource = 'lock_screen' | 'paywall' | 'cap_message' | 'onboarding';

export type AnalyticsEvents = {
  paywall_opened_from_lock: { item_id: string; source: PurchaseSource };
  purchase_completed: { plan: string; source: PurchaseSource };
};

export type AnalyticsEventName = keyof AnalyticsEvents;
export type AnalyticsSink = (event: string, props: Record<string, unknown>) => void;

const devSink: AnalyticsSink = (event, props) => {
  if (__DEV__) console.log(`[analytics] ${event}`, props);
};

let sink: AnalyticsSink = devSink;

export function setAnalyticsSink(next: AnalyticsSink | null): void {
  sink = next ?? devSink;
}

export function track<E extends AnalyticsEventName>(event: E, props: AnalyticsEvents[E]): void {
  try {
    sink(event, props);
  } catch {
    // Analytics must never break the app.
  }
}
