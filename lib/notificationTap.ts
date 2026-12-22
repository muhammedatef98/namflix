/**
 * Where tapping a notification takes the person: to the thing it talked
 * about. Each notification carries a fixed `target` name in its data (never a
 * free-form link), and only the targets below lead anywhere — anything else,
 * whatever its data says, opens nothing.
 */

export type NotificationTargetName = 'winddown' | 'bedtime' | 'morning' | 'diary' | 'trial';

export type NotificationTap = { kind: 'route'; route: string } | { kind: 'url'; url: string };

interface TapContext {
  /** A tool-night waiting for its morning rating (the home check-in card). */
  hasPendingCheckIn: boolean;
  platform: 'ios' | 'android';
}

const SUBSCRIPTIONS_URL: Record<TapContext['platform'], string> = {
  ios: 'https://apps.apple.com/account/subscriptions',
  android: 'https://play.google.com/store/account/subscriptions',
};

/** Builds before targets existed sent `{ url: '/diary' }` (wake-up, weekly). */
const LEGACY_URLS: Record<string, NotificationTargetName> = { '/diary': 'diary' };

function targetOf(data: Record<string, unknown> | undefined): NotificationTargetName | null {
  if (!data) return null;
  const { target, url } = data;
  if (typeof target === 'string') {
    const known: readonly string[] = ['winddown', 'bedtime', 'morning', 'diary', 'trial'];
    return known.includes(target) ? (target as NotificationTargetName) : null;
  }
  return typeof url === 'string' ? (LEGACY_URLS[url] ?? null) : null;
}

/** Pure: the destination for a tapped notification's data, or null. */
export function resolveNotificationTap(
  data: Record<string, unknown> | undefined,
  ctx: TapContext,
): NotificationTap | null {
  switch (targetOf(data)) {
    case 'winddown':
      return { kind: 'route', route: '/winddown' };
    case 'bedtime':
      return { kind: 'route', route: '/night' };
    case 'morning':
      // "How did you sleep? One tap…" is the home check-in card; when there is
      // no tool-night to rate, the diary is where last night gets logged.
      return { kind: 'route', route: ctx.hasPendingCheckIn ? '/' : '/diary' };
    case 'diary':
      return { kind: 'route', route: '/diary' };
    case 'trial':
      return { kind: 'url', url: SUBSCRIPTIONS_URL[ctx.platform] };
    default:
      return null;
  }
}
