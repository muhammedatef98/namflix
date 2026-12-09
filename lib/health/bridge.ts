import type { HealthBridge } from './types';

/** Web, tests and any platform without a health store: everything is a no-op. */
export const bridge: HealthBridge = {
  isAvailable: async () => false,
  requestWrite: async () => false,
  writeSleep: async () => undefined,
  writeMindful: async () => undefined,
};
