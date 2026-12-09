import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useLocale } from '@/contexts/LocaleContext';
import { LOCK_SCREEN_ARTWORK_URL } from '@/lib/links';
import { SOUND_TRACKS, type SoundTrack } from '@/lib/mediaLibrary';
import { playableUri } from '@/lib/offlineAudio';
import { rememberLastMix } from '@/lib/lastSession';
import { FADE_TICK_MS, WHISPER_VOLUME, fadeMsFor, fadeStartMs, fadedVolume } from '@/lib/sleepTimer';
import { currentWakeAlarm, isArmedSoon } from '@/lib/wakeAlarm';

/**
 * App-wide sound mixer. Like PlaybackContext, the players live HERE — not in
 * the mixer screen — so a blend keeps playing while the user browses the rest
 * of the app and even after they leave the mixer, stopping only when they stop
 * it. The mixer screen and the mini-player bar are views over this state.
 */

export const MAX_LAYERS = 3;
const DEFAULT_VOLUME = 0.7;

export interface MixLayer {
  track: SoundTrack;
  volume: number;
}

type MixerValue = {
  layers: MixLayer[];
  playing: boolean;
  hasMix: boolean;
  addLayer: (track: SoundTrack) => void;
  removeLayer: (trackId: string) => void;
  setVolume: (trackId: string, volume: number) => void;
  toggle: () => void;
  applyPreset: (trackIds: string[]) => void;
  timerMin: number | null;
  timerEndsAt: number | null;
  /** Sleep timer for the whole blend; null (or the active value) cancels. */
  setTimer: (min: number | null) => void;
  /** Full stop: releases every layer and clears the mix. */
  clear: () => void;
};

const MixerContext = createContext<MixerValue | null>(null);

export function MixerProvider({ children }: { children: ReactNode }) {
  const { t, tc } = useLocale();
  const [layers, setLayers] = useState<MixLayer[]>([]);
  const [playing, setPlaying] = useState(true);
  // Imperative players live outside React state; keyed by track id.
  const playersRef = useRef<Map<string, AudioPlayer>>(new Map());
  const playingRef = useRef(true);
  const layersRef = useRef<MixLayer[]>([]);
  const [timerMin, setTimerMin] = useState<number | null>(null);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    layersRef.current = layers;
  }, [layers]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  // Remember the current blend so the home screen can offer "resume".
  useEffect(() => {
    if (layers.length > 0) void rememberLastMix(layers.map((l) => l.track.id));
  }, [layers]);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(
      () => undefined,
    );
    const players = playersRef.current;
    return () => {
      for (const p of players.values()) p.release();
      players.clear();
    };
  }, []);

  // Lock-screen / notification controls. Only one player can own them, so the
  // first layer leads: it carries the "Your mix" metadata, and play/pause done
  // outside the app on it is applied to every other layer too.
  const leadKey = layers[0]?.track.id ?? null;
  const layerNames = layers.map((l) => tc(l.track.title)).join(' · ');
  useEffect(() => {
    if (!leadKey) return;
    const lead = playersRef.current.get(leadKey);
    if (!lead) return;
    try {
      lead.setActiveForLockScreen(
        true,
        { title: t('mixerTitle'), artist: layerNames, albumTitle: 'Namflix', artworkUrl: LOCK_SCREEN_ARTWORK_URL },
        { showSeekForward: false, showSeekBackward: false },
      );
    } catch {
      // controls are optional; the mix keeps playing either way
    }
    let last: boolean | null = null;
    const sub = lead.addListener('playbackStatusUpdate', (status) => {
      if (last !== null && status.playing !== last && status.playing !== playingRef.current) {
        for (const [id, p] of playersRef.current) {
          if (id === leadKey) continue;
          if (status.playing) p.play();
          else p.pause();
        }
        setPlaying(status.playing);
      }
      last = status.playing;
    });
    return () => {
      sub.remove();
      try {
        playersRef.current.get(leadKey)?.clearLockScreenControls();
      } catch {
        // already released
      }
    };
  }, [leadKey, layerNames, t]);

  const addLayer = useCallback((track: SoundTrack) => {
    setLayers((prev) => {
      if (prev.length >= MAX_LAYERS || prev.some((l) => l.track.id === track.id)) return prev;
      const player = createAudioPlayer({ uri: playableUri(track) });
      player.loop = true;
      player.volume = DEFAULT_VOLUME;
      player.play();
      playersRef.current.set(track.id, player);
      setPlaying(true);
      return [...prev, { track, volume: DEFAULT_VOLUME }];
    });
  }, []);

  const removeLayer = useCallback((trackId: string) => {
    const player = playersRef.current.get(trackId);
    if (player) {
      player.release();
      playersRef.current.delete(trackId);
    }
    setLayers((prev) => prev.filter((l) => l.track.id !== trackId));
  }, []);

  const setVolume = useCallback((trackId: string, volume: number) => {
    const player = playersRef.current.get(trackId);
    if (player) player.volume = volume;
    setLayers((prev) => prev.map((l) => (l.track.id === trackId ? { ...l, volume } : l)));
  }, []);

  const toggle = useCallback(() => {
    setPlaying((prev) => {
      const next = !prev;
      for (const p of playersRef.current.values()) {
        if (next) p.play();
        else p.pause();
      }
      return next;
    });
  }, []);

  const applyPreset = useCallback((trackIds: string[]) => {
    for (const p of playersRef.current.values()) p.release();
    playersRef.current.clear();
    const fresh: MixLayer[] = trackIds
      .map((id) => SOUND_TRACKS.find((tr) => tr.id === id))
      .filter((tr): tr is SoundTrack => tr !== undefined)
      .map((track) => {
        const player = createAudioPlayer({ uri: playableUri(track) });
        player.loop = true;
        player.volume = DEFAULT_VOLUME;
        player.play();
        playersRef.current.set(track.id, player);
        return { track, volume: DEFAULT_VOLUME };
      });
    setLayers(fresh);
    setPlaying(true);
  }, []);

  const restoreVolumes = () => {
    for (const l of layersRef.current) {
      const p = playersRef.current.get(l.track.id);
      if (p) p.volume = l.volume;
    }
  };

  const cancelTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (fadeRef.current) clearInterval(fadeRef.current);
    timerRef.current = null;
    fadeRef.current = null;
    setTimerMin(null);
    setTimerEndsAt(null);
  }, []);

  // Fade every layer together from its own level, then pause the blend and put
  // the levels back so the next play sounds the way the person mixed it.
  const fadeOut = useCallback((fadeMs: number) => {
    const from = new Map(layersRef.current.map((l) => [l.track.id, l.volume]));
    const started = Date.now();
    const whisper = isArmedSoon(currentWakeAlarm());
    fadeRef.current = setInterval(() => {
      const elapsed = Date.now() - started;
      for (const [id, p] of playersRef.current) {
        const v0 = from.get(id) ?? 0;
        p.volume = Math.max(whisper ? Math.min(WHISPER_VOLUME, v0) : 0, fadedVolume(v0, elapsed, fadeMs));
      }
      if (elapsed >= fadeMs && whisper) {
        // Keep whispering until the wake-up takes over.
        cancelTimer();
        return;
      }
      if (elapsed >= fadeMs) {
        for (const p of playersRef.current.values()) p.pause();
        restoreVolumes();
        setPlaying(false);
        cancelTimer();
      }
    }, FADE_TICK_MS);
  }, [cancelTimer]);

  const setTimer = useCallback(
    (min: number | null) => {
      const wasFading = fadeRef.current !== null;
      cancelTimer();
      if (wasFading) restoreVolumes();
      if (min === null || min === timerMin) return;
      setTimerMin(min);
      setTimerEndsAt(Date.now() + min * 60_000);
      timerRef.current = setTimeout(() => fadeOut(fadeMsFor(min)), fadeStartMs(min));
    },
    [timerMin, cancelTimer, fadeOut],
  );

  useEffect(() => () => cancelTimer(), [cancelTimer]);

  const clear = useCallback(() => {
    cancelTimer();
    for (const p of playersRef.current.values()) p.release();
    playersRef.current.clear();
    setLayers([]);
    setPlaying(true);
  }, [cancelTimer]);

  const value = useMemo<MixerValue>(
    () => ({
      layers,
      playing,
      hasMix: layers.length > 0,
      addLayer,
      removeLayer,
      setVolume,
      toggle,
      applyPreset,
      timerMin,
      timerEndsAt,
      setTimer,
      clear,
    }),
    [layers, playing, addLayer, removeLayer, setVolume, toggle, applyPreset, timerMin, timerEndsAt, setTimer, clear],
  );

  return <MixerContext.Provider value={value}>{children}</MixerContext.Provider>;
}

export function useMixer(): MixerValue {
  const ctx = useContext(MixerContext);
  if (!ctx) throw new Error('useMixer must be used within MixerProvider');
  return ctx;
}
