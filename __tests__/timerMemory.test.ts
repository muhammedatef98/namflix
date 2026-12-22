jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRememberedTimer, loadRememberedTimer, rememberTimer } from '@/lib/timerMemory';

describe('remembered sleep timer', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await rememberTimer(null);
  });

  test('nothing is remembered on a first run', async () => {
    await AsyncStorage.clear();
    expect(await loadRememberedTimer()).toBeNull();
  });

  test('the last choice comes back after a restart', async () => {
    await rememberTimer(45);
    expect(getRememberedTimer()).toBe(45);
    await rememberTimer(null);
    await AsyncStorage.setItem('namflix.lastTimer', '45');
    expect(await loadRememberedTimer()).toBe(45);
  });

  test('turning the timer off is remembered too', async () => {
    await rememberTimer(30);
    await rememberTimer(null);
    expect(await AsyncStorage.getItem('namflix.lastTimer')).toBe('off');
    expect(await loadRememberedTimer()).toBeNull();
  });

  test('a value that is not a timer option is ignored', async () => {
    for (const bad of ['7', '-30', 'abc', '30.5', '']) {
      await AsyncStorage.setItem('namflix.lastTimer', bad);
      expect(await loadRememberedTimer()).toBeNull();
    }
    await rememberTimer(999);
    expect(getRememberedTimer()).toBeNull();
  });
});
