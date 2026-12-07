/**
 * The sound library — fully owned or verifiably licensed, hosted on the
 * project's own Supabase Storage (public `sounds` bucket), so availability and
 * rights are entirely under our control. Two kinds of tracks:
 *
 *  1. Originals: ambient beds synthesized in-house with ffmpeg (shaped noise +
 *     phase-aligned modulation) — 100% ours, no third-party rights at all.
 *  2. Field recordings with explicit free licenses, verified on Wikimedia
 *     Commons before inclusion:
 *       - thunder-real: "Thunderstorm after hot summer day" parts 2+3 — Public Domain
 *       - city-rain:    "Urban Street on a Rainy Afternoon" (Extemporalist) — CC0
 *       - cicada-dusk:  "Cicada 20200619" (Shyamal) — CC0
 *
 * Every file is loudness-normalized (−22 LUFS) and loop-processed (tail
 * crossfaded into head, or modulation period aligned to file length) so
 * `player.loop = true` is seamless — which is why durations read "∞".
 */

import type { Lang, Localized } from '@/lib/i18n';
import { SOUND_TRACKS } from '@/lib/soundTracks.data';

// Re-exported so existing imports (`@/lib/mediaLibrary`) keep working while the
// track data itself lives in soundTracks.data.ts.
export { SOUND_TRACKS };

export type MediaCategory = 'rain' | 'water' | 'noise' | 'cozy';
export type SoundArt =
  | 'rain'
  | 'waves'
  | 'fire'
  | 'wind'
  | 'night'
  | 'fan'
  | 'thunder'
  | 'waterfall'
  | 'snow'
  | 'train'
  | 'forest'
  | 'cat'
  | 'birds';

export const CATEGORY_LABEL: Record<MediaCategory, Localized> = {
  rain: { en: 'Rain & thunder', ar: 'المطر والرعد' },
  water: { en: 'Water & waves', ar: 'الماء والأمواج' },
  noise: { en: 'Steady noise', ar: 'ضوضاء ثابتة' },
  cozy: { en: 'Night & nature', ar: 'ليلٌ وطبيعة' },
};

export interface SoundTrack {
  id: string;
  category: MediaCategory;
  art: SoundArt;
  title: Localized;
  subtitle: Localized;
  /** Short, honest "why it helps" line. */
  note: Localized;
  /** Direct, streamable MP3 on our own Supabase Storage. */
  audioUrl: string;
  duration: Localized;
  langs: Lang[];
}


export const MEDIA_ORDER: MediaCategory[] = ['rain', 'water', 'noise', 'cozy'];

export function tracksForLang(lang: Lang): SoundTrack[] {
  return SOUND_TRACKS.filter((t) => t.langs.includes(lang));
}

export function tracksByCategory(lang: Lang, category: MediaCategory): SoundTrack[] {
  return tracksForLang(lang).filter((t) => t.category === category);
}

export function trackById(id: string): SoundTrack | undefined {
  return SOUND_TRACKS.find((t) => t.id === id);
}

/** A random playable track — used by the "play something for me" shortcut. */
export function randomTrack(lang: Lang): SoundTrack {
  const pool = tracksForLang(lang);
  return pool[Math.floor(Math.random() * pool.length)];
}
