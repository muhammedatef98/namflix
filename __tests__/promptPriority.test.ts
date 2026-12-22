import { pickFirstVisible } from '@/lib/promptPriority';

describe('home prompt priority', () => {
  const order = ['checkin', 'reminder', 'now', 'sleepcheck', 'weekly'];

  test('shows the most important card that has something to say', () => {
    expect(pickFirstVisible(order, { reminder: true, now: true, weekly: true })).toBe('reminder');
  });

  test('falls through to the next card when the first is hidden', () => {
    expect(pickFirstVisible(order, { checkin: false, reminder: false, now: true })).toBe('now');
  });

  test('shows nothing when no card has anything to say', () => {
    expect(pickFirstVisible(order, {})).toBeNull();
    expect(pickFirstVisible(order, { checkin: false, weekly: false })).toBeNull();
  });
});
