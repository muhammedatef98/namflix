import { createIdleTimer } from '@/lib/idleTimer';

describe('idle timer', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('fires once after the idle period with no touches', () => {
    const onIdle = jest.fn();
    createIdleTimer(60_000, onIdle);
    jest.advanceTimersByTime(59_999);
    expect(onIdle).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(onIdle).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(120_000);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  test('a touch restarts the countdown', () => {
    const onIdle = jest.fn();
    const idle = createIdleTimer(60_000, onIdle);
    jest.advanceTimersByTime(50_000);
    idle.poke();
    jest.advanceTimersByTime(50_000);
    expect(onIdle).not.toHaveBeenCalled();
    jest.advanceTimersByTime(10_000);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  test('cancel stops it for good, even if poked later', () => {
    const onIdle = jest.fn();
    const idle = createIdleTimer(60_000, onIdle);
    idle.cancel();
    idle.poke();
    jest.advanceTimersByTime(120_000);
    expect(onIdle).not.toHaveBeenCalled();
  });
});
