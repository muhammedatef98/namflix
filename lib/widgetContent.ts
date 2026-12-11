/**
 * What the home-screen widget shows: the last sound, in the app's language.
 * Read from on-device storage so the Android widget's headless task and the
 * iOS sync can both build it without the UI running.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { pick, type ArabicStyle, type Lang, type Localized } from '@/lib/i18n';
import { SOUND_TRACKS } from '@/lib/soundTracks.data';
import { getLastTrack } from '@/lib/lastSession';

export const RESUME_URI = 'namflix://resume';
export const DEFAULT_WIDGET_TRACK = 'rain-soft';

export interface WidgetContent {
  kicker: string;
  title: string;
  cta: string;
  uri: string;
}

const KICKER: Localized = { en: 'Tonight', ar: 'الليلة', eg: 'الليلة' };
const CTA: Localized = { en: 'Tap to play', ar: 'المس للتشغيل', eg: 'دوس وشغّل' };

export function buildWidgetContent(trackId: string | null, lang: Lang, style: ArabicStyle): WidgetContent {
  const track = SOUND_TRACKS.find((s) => s.id === trackId) ?? SOUND_TRACKS.find((s) => s.id === DEFAULT_WIDGET_TRACK);
  return {
    kicker: pick(KICKER, lang, style),
    title: track ? pick(track.title, lang, style) : 'Namflix',
    cta: pick(CTA, lang, style),
    uri: RESUME_URI,
  };
}

export async function loadWidgetContent(): Promise<WidgetContent> {
  const [trackId, lang, style] = await Promise.all([
    getLastTrack(),
    AsyncStorage.getItem('namflix.lang').catch(() => null),
    AsyncStorage.getItem('namflix.arabicStyle').catch(() => null),
  ]);
  return buildWidgetContent(trackId, lang === 'en' ? 'en' : 'ar', style === 'fusha' ? 'fusha' : 'eg');
}
