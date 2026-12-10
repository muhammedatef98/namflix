jest.mock('posthog-react-native', () => jest.fn());
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import PostHog from 'posthog-react-native';
import { initAnalytics, isAnalyticsEnabled, setAnalyticsEnabled, setAnalyticsSink, track } from '@/lib/analytics';

describe('analytics', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    setAnalyticsSink(null);
  });

  test('is on by default and remembers being turned off', async () => {
    expect(await isAnalyticsEnabled()).toBe(true);
    await setAnalyticsEnabled(false);
    expect(await isAnalyticsEnabled()).toBe(false);
    await setAnalyticsEnabled(true);
    expect(await isAnalyticsEnabled()).toBe(true);
  });

  test('does not start PostHog without a key', async () => {
    await initAnalytics();
    expect(PostHog).not.toHaveBeenCalled();
  });

  test('sends events to the sink and never throws', () => {
    const sink = jest.fn();
    setAnalyticsSink(sink);
    track('program_night_done', { night: 3 });
    expect(sink).toHaveBeenCalledWith('program_night_done', { night: 3 });
    setAnalyticsSink(() => {
      throw new Error('boom');
    });
    expect(() => track('diary_logged', {})).not.toThrow();
  });
});
