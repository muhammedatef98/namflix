import { isScreenDark, setScreenDark, subscribeScreenDark } from '@/lib/screenDark';

describe('screen dark flag', () => {
  afterEach(() => setScreenDark(false));

  test('starts off and follows set', () => {
    expect(isScreenDark()).toBe(false);
    setScreenDark(true);
    expect(isScreenDark()).toBe(true);
  });

  test('tells listeners only when the value changes', () => {
    const listener = jest.fn();
    const unsubscribe = subscribeScreenDark(listener);
    setScreenDark(true);
    setScreenDark(true);
    setScreenDark(false);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    setScreenDark(true);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
