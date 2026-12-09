/** What a platform health bridge must do. Write-only, by design. */
export interface HealthBridge {
  /** Is Apple Health / Health Connect usable on this device at all? */
  isAvailable(): Promise<boolean>;
  /** Ask for write access (sleep + mindful minutes). Resolves true if granted. */
  requestWrite(): Promise<boolean>;
  writeSleep(start: Date, end: Date): Promise<void>;
  writeMindful(start: Date, end: Date): Promise<void>;
}
