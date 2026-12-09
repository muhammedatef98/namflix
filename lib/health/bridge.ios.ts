import type { HealthBridge } from './types';

// Loaded lazily so a dev client built before HealthKit was added (or Expo Go)
// degrades to "not available" instead of crashing at import time.
type HK = typeof import('@kingstinct/react-native-healthkit');
let hk: HK | null | undefined;
function load(): HK | null {
  if (hk !== undefined) return hk;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hk = require('@kingstinct/react-native-healthkit') as HK;
  } catch {
    hk = null;
  }
  return hk;
}

const SLEEP = 'HKCategoryTypeIdentifierSleepAnalysis' as const;
const MINDFUL = 'HKCategoryTypeIdentifierMindfulSession' as const;

export const bridge: HealthBridge = {
  async isAvailable() {
    const mod = load();
    if (!mod) return false;
    try {
      return await mod.isHealthDataAvailableAsync();
    } catch {
      return false;
    }
  },
  async requestWrite() {
    const mod = load();
    if (!mod) return false;
    // HealthKit never reveals whether write access was granted beyond this call
    // returning; a denied type simply fails to save later (handled silently).
    return mod.requestAuthorization({ toShare: [SLEEP, MINDFUL], toRead: [] });
  },
  async writeSleep(start, end) {
    const mod = load();
    if (!mod) return;
    await mod.saveCategorySample(SLEEP, mod.CategoryValueSleepAnalysis.asleepUnspecified, start, end);
  },
  async writeMindful(start, end) {
    const mod = load();
    if (!mod) return;
    await mod.saveCategorySample(MINDFUL, 0, start, end);
  },
};
