jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ExpoHaptics from 'expo-haptics';
import * as Haptics from '@/lib/haptics';

describe('vibration setting', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await Haptics.setHapticsOn(true);
    jest.clearAllMocks();
  });

  test('is on by default and passes vibrations through', async () => {
    await AsyncStorage.clear();
    expect(await Haptics.loadHapticsOn()).toBe(true);
    await Haptics.selectionAsync();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    expect(ExpoHaptics.selectionAsync).toHaveBeenCalledTimes(1);
    expect(ExpoHaptics.impactAsync).toHaveBeenCalledWith('light');
    expect(ExpoHaptics.notificationAsync).toHaveBeenCalledWith('success');
  });

  test('turned off, nothing vibrates and the choice survives a restart', async () => {
    await Haptics.setHapticsOn(false);
    await Haptics.selectionAsync();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    expect(ExpoHaptics.selectionAsync).not.toHaveBeenCalled();
    expect(ExpoHaptics.impactAsync).not.toHaveBeenCalled();
    expect(ExpoHaptics.notificationAsync).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem('namflix.haptics')).toBe('off');
    await Haptics.setHapticsOn(true);
    await AsyncStorage.setItem('namflix.haptics', 'off');
    expect(await Haptics.loadHapticsOn()).toBe(false);
  });

  test('turning it back on gives one confirming tap', async () => {
    await Haptics.setHapticsOn(false);
    await Haptics.setHapticsOn(true);
    expect(Haptics.getHapticsOn()).toBe(true);
    expect(ExpoHaptics.selectionAsync).toHaveBeenCalledTimes(1);
  });
});
