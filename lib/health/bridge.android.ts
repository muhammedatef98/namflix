import type { HealthBridge } from './types';

type HC = typeof import('react-native-health-connect');
let hc: HC | null | undefined;
function load(): HC | null {
  if (hc !== undefined) return hc;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hc = require('react-native-health-connect') as HC;
  } catch {
    hc = null;
  }
  return hc;
}

let ready = false;
async function init(mod: HC): Promise<boolean> {
  if (ready) return true;
  const status = await mod.getSdkStatus();
  if (status !== mod.SdkAvailabilityStatus.SDK_AVAILABLE) return false;
  ready = await mod.initialize();
  return ready;
}

/** Mindfulness sessions arrived in a later Health Connect release. */
async function mindfulSupported(mod: HC): Promise<boolean> {
  try {
    const s = await mod.getFeatureStatus(mod.HealthConnectFeature.MINDFULNESS_SESSION);
    return s === mod.FeatureStatus.AVAILABLE;
  } catch {
    return false;
  }
}

export const bridge: HealthBridge = {
  async isAvailable() {
    const mod = load();
    if (!mod) return false;
    try {
      return await init(mod);
    } catch {
      return false;
    }
  },
  async requestWrite() {
    const mod = load();
    if (!mod || !(await init(mod))) return false;
    const wanted: { accessType: 'write'; recordType: 'SleepSession' | 'MindfulnessSession' }[] = [
      { accessType: 'write', recordType: 'SleepSession' },
    ];
    if (await mindfulSupported(mod)) wanted.push({ accessType: 'write', recordType: 'MindfulnessSession' });
    const granted = await mod.requestPermission(wanted);
    return granted.some((p) => 'recordType' in p && p.recordType === 'SleepSession');
  },
  async writeSleep(start, end) {
    const mod = load();
    if (!mod || !(await init(mod))) return;
    await mod.insertRecords([
      { recordType: 'SleepSession', startTime: start.toISOString(), endTime: end.toISOString(), title: 'Namflix' },
    ]);
  },
  async writeMindful(start, end) {
    const mod = load();
    if (!mod || !(await init(mod)) || !(await mindfulSupported(mod))) return;
    await mod.insertRecords([
      {
        recordType: 'MindfulnessSession',
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        mindfulnessSessionType: mod.MindfulnessSessionType.BREATHING,
        title: 'Namflix',
      },
    ]);
  },
};
