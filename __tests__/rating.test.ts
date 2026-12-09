import { shouldAskForReview, MIN_USES, COOLDOWN_DAYS } from '@/lib/rating';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 10);

describe('shouldAskForReview', () => {
  test('never asks a brand-new user', () => {
    expect(shouldAskForReview({ uses: MIN_USES - 1, lastPrompt: 0 }, NOW)).toBe(false);
  });

  test('asks once the user has enough launches and was never asked', () => {
    expect(shouldAskForReview({ uses: MIN_USES, lastPrompt: 0 }, NOW)).toBe(true);
  });

  test('waits out the cooldown after a request', () => {
    const lastPrompt = NOW - (COOLDOWN_DAYS - 1) * DAY;
    expect(shouldAskForReview({ uses: 20, lastPrompt }, NOW)).toBe(false);
  });

  test('asks again once the cooldown has passed', () => {
    const lastPrompt = NOW - COOLDOWN_DAYS * DAY;
    expect(shouldAskForReview({ uses: 20, lastPrompt }, NOW)).toBe(true);
  });
});
