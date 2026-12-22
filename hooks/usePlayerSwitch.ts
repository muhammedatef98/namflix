/**
 * Player navigation: swipe sideways to the next / previous sound of the same
 * kind, and "layer another sound", which hands the current sound plus the
 * picked one to the mixer (carrying the sleep timer over).
 */
import { useMemo, useRef, useState } from 'react';
import { PanResponder } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from '@/lib/haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import { useMixer } from '@/contexts/MixerContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { tracksByCategory, tracksForLang, trackById, type SoundTrack } from '@/lib/mediaLibrary';
import { neighborTrackId, layerSuggestions } from '@/lib/trackNav';

const SWIPE_START_PX = 18;
const SWIPE_COMMIT_PX = 60;
const LAYER_SUGGESTIONS = 6;

export function usePlayerSwitch(track: SoundTrack | undefined) {
  const { lang, isRTL } = useLocale();
  const router = useRouter();
  const playback = usePlayback();
  const mixer = useMixer();
  const { isLocked, open } = useFeatureGate();
  const [layerOpen, setLayerOpen] = useState(false);

  const go = (dir: 1 | -1) => {
    if (!track) return;
    const list = tracksByCategory(lang, track.category);
    const next = neighborTrackId(list, track.id, dir, (id) => !isLocked(`/player/${id}`));
    if (!next) return;
    Haptics.selectionAsync().catch(() => undefined);
    router.setParams({ id: next });
  };

  // Latest `go` for the responder, which is created once.
  const goRef = useRef(go);
  goRef.current = go;
  const rtlRef = useRef(isRTL);
  rtlRef.current = isRTL;

  const panHandlers = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) =>
          Math.abs(g.dx) > SWIPE_START_PX && Math.abs(g.dx) > Math.abs(g.dy) * 2,
        onPanResponderRelease: (_e, g) => {
          if (Math.abs(g.dx) < SWIPE_COMMIT_PX) return;
          // Reading direction decides "next": leftward in English, rightward in Arabic.
          const towardsEnd = rtlRef.current ? g.dx > 0 : g.dx < 0;
          goRef.current(towardsEnd ? 1 : -1);
        },
      }).panHandlers,
    [],
  );

  const layerTracks = useMemo(() => {
    if (!track) return [];
    return layerSuggestions(tracksForLang(lang), track.id, LAYER_SUGGESTIONS)
      .map(trackById)
      .filter((tr): tr is SoundTrack => tr !== undefined);
  }, [track, lang]);

  const mixerLocked = isLocked('/mixer');

  const pickLayer = (layerId: string) => {
    setLayerOpen(false);
    if (!track) return;
    if (mixerLocked) {
      open('/mixer'); // shows the premium sheet
      return;
    }
    const timer = playback.timerMin;
    playback.stop();
    mixer.applyPreset([track.id, layerId]);
    if (timer !== null) mixer.setTimer(timer);
    Haptics.selectionAsync().catch(() => undefined);
    router.replace('/mixer');
  };

  return { go, panHandlers, layerOpen, setLayerOpen, layerTracks, mixerLocked, pickLayer };
}
