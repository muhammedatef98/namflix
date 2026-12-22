jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMeteorsOn, loadMeteorsOn, setMeteorsOn } from '@/lib/meteors';

describe('shooting stars setting', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await setMeteorsOn(true);
  });

  test('is on by default', async () => {
    await AsyncStorage.clear();
    expect(await loadMeteorsOn()).toBe(true);
  });

  test('turning it off is saved and read back after a restart', async () => {
    await setMeteorsOn(false);
    expect(getMeteorsOn()).toBe(false);
    expect(await AsyncStorage.getItem('namflix.meteors')).toBe('off');
    await setMeteorsOn(true);
    await AsyncStorage.setItem('namflix.meteors', 'off');
    expect(await loadMeteorsOn()).toBe(false);
  });

  test('an unknown stored value keeps them on', async () => {
    await AsyncStorage.setItem('namflix.meteors', 'garbage');
    expect(await loadMeteorsOn()).toBe(true);
  });
});
