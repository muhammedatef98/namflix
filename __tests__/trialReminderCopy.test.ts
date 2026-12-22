jest.mock('expo-notifications', () => ({}));
jest.mock('@/lib/notifications', () => ({ ensurePermission: jest.fn() }));

import { trialReminderCopy } from '@/lib/trialReminder';

describe('trial-end reminder wording', () => {
  test('follows the chosen language and Arabic dialect', () => {
    const en = trialReminderCopy('en', 'eg', 'ios');
    const fusha = trialReminderCopy('ar', 'fusha', 'ios');
    const eg = trialReminderCopy('ar', 'eg', 'ios');
    expect(en.title).toMatch(/free trial/i);
    expect(fusha.title).not.toBe(eg.title);
    expect(eg.title).toMatch(/التجربة/);
  });

  test('points to the right store for cancelling', () => {
    expect(trialReminderCopy('en', 'eg', 'ios').body).toMatch(/Apple/);
    expect(trialReminderCopy('en', 'eg', 'android').body).toMatch(/Play/);
    expect(trialReminderCopy('ar', 'eg', 'android').body).toMatch(/بلاي/);
    expect(trialReminderCopy('ar', 'fusha', 'android').body).not.toMatch(/Apple/);
  });
});
