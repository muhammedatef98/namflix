import { resolveNotificationTap } from '@/lib/notificationTap';

const ctx = (hasPendingCheckIn: boolean, platform: 'ios' | 'android' = 'ios') => ({ hasPendingCheckIn, platform });

describe('where a tapped notification leads', () => {
  test('wind-down reminder opens the wind-down routine', () => {
    expect(resolveNotificationTap({ target: 'winddown' }, ctx(false))).toEqual({ kind: 'route', route: '/winddown' });
  });

  test('bedtime reminder opens the night screen', () => {
    expect(resolveNotificationTap({ target: 'bedtime' }, ctx(false))).toEqual({ kind: 'route', route: '/night' });
  });

  test('morning nudge opens the check-in when one is waiting, else the diary', () => {
    expect(resolveNotificationTap({ target: 'morning' }, ctx(true))).toEqual({ kind: 'route', route: '/' });
    expect(resolveNotificationTap({ target: 'morning' }, ctx(false))).toEqual({ kind: 'route', route: '/diary' });
  });

  test('wake-up and weekly summary open the diary', () => {
    expect(resolveNotificationTap({ target: 'diary' }, ctx(false))).toEqual({ kind: 'route', route: '/diary' });
  });

  test('trial reminder opens the store subscriptions page for the platform', () => {
    expect(resolveNotificationTap({ target: 'trial' }, ctx(false, 'ios'))).toEqual({
      kind: 'url',
      url: 'https://apps.apple.com/account/subscriptions',
    });
    expect(resolveNotificationTap({ target: 'trial' }, ctx(false, 'android'))).toEqual({
      kind: 'url',
      url: 'https://play.google.com/store/account/subscriptions',
    });
  });

  test('notifications scheduled by older builds ({ url: "/diary" }) still work', () => {
    expect(resolveNotificationTap({ url: '/diary' }, ctx(false))).toEqual({ kind: 'route', route: '/diary' });
  });

  test('anything unknown opens nothing', () => {
    expect(resolveNotificationTap({ target: 'premium' }, ctx(false))).toBeNull();
    expect(resolveNotificationTap({ url: 'https://evil.example' }, ctx(false))).toBeNull();
    expect(resolveNotificationTap(undefined, ctx(false))).toBeNull();
  });
});
