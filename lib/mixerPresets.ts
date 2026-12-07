/**
 * User-saved mixer blends. The user names a blend ("Rain + fan") and recalls
 * it with one tap. On-device only (AsyncStorage).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'namflix.mixerPresets';
const MAX_PRESETS = 12;

export interface MixerPreset {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: string;
}

export async function getPresets(): Promise<MixerPreset[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MixerPreset[]) : [];
  } catch {
    return [];
  }
}

async function write(presets: MixerPreset[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(presets.slice(0, MAX_PRESETS))).catch(
    () => undefined,
  );
}

/** Save a named blend. Returns the new list (newest first). */
export async function savePreset(name: string, trackIds: string[]): Promise<MixerPreset[]> {
  const trimmed = name.trim();
  if (!trimmed || trackIds.length === 0) return getPresets();
  const existing = await getPresets();
  const preset: MixerPreset = {
    id: `${Date.now()}`,
    name: trimmed.slice(0, 40),
    trackIds,
    createdAt: new Date().toISOString(),
  };
  const next = [preset, ...existing];
  await write(next);
  return next.slice(0, MAX_PRESETS);
}

export async function removePreset(id: string): Promise<MixerPreset[]> {
  const next = (await getPresets()).filter((p) => p.id !== id);
  await write(next);
  return next;
}
