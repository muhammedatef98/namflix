jest.mock('expo-notifications', () => ({}));

import { nextWeeklyNoticeAt, weeklyNoticeCopy } from '@/lib/weeklyNotice';

const week = (good: number, tracked: number, prevGood: number, prevTracked: number) => ({
  good,
  tracked,
  prevGood,
  prevTracked,
});

describe('weekly summary notification time', () => {
  test('lands on the coming Friday at 10:00', () => {
    // Tuesday 16 Dec 2026, 22:00
    const at = nextWeeklyNoticeAt(new Date(2026, 11, 15, 22, 0));
    expect([at.getDay(), at.getDate(), at.getHours(), at.getMinutes()]).toEqual([5, 18, 10, 0]);
  });

  test('on Friday before 10:00 it is the same morning', () => {
    const at = nextWeeklyNoticeAt(new Date(2026, 11, 18, 8, 30));
    expect([at.getDate(), at.getHours()]).toEqual([18, 10]);
  });

  test('on Friday after 10:00 it moves to next Friday', () => {
    const at = nextWeeklyNoticeAt(new Date(2026, 11, 18, 10, 0));
    expect(at.getDate()).toBe(25);
  });
});

describe('weekly summary notification wording', () => {
  test('says nothing until two nights are logged', () => {
    expect(weeklyNoticeCopy(week(1, 1, 0, 0), 'ar', 'eg')).toBeNull();
  });

  test('Egyptian, with the comparison (digits as the rest of the app shows them)', () => {
    const copy = weeklyNoticeCopy(week(4, 5, 2, 6), 'ar', 'eg');
    expect(copy?.title).toBe('نومك الأسبوع ده');
    expect(copy?.body).toBe('4 ليالي نمت فيها كويس الأسبوع ده، من 5 سجلتهم. أكتر من 2 الأسبوع اللي فات، الموضوع شغال.');
  });

  test('Fusha differs from Egyptian', () => {
    const fusha = weeklyNoticeCopy(week(4, 5, 2, 6), 'ar', 'fusha');
    expect(fusha?.title).toBe('نومك هذا الأسبوع');
    expect(fusha?.body.startsWith('4 ليال جيدة')).toBe(true);
  });

  test('English, and no comparison when last week has no answers', () => {
    const copy = weeklyNoticeCopy(week(3, 4, 0, 0), 'en', 'eg');
    expect(copy?.body).toBe('3 good nights this week, out of 4 you told us about.');
  });
});
