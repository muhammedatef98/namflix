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
import { trackById, type SoundTrack } from '@/lib/mediaLibrary';
import { useLocale } from '@/contexts/LocaleContext';
import { LOCK_SCREEN_ARTWORK_URL } from '@/lib/links';
import { FADE_TICK_MS, WHISPER_VOLUME, fadeMsFor, fadeStartMs, fadedVolume } from '@/lib/sleepTimer';
import { currentWakeAlarm, isArmedSoon } from '@/lib/wakeAlarm';
import { playableUri } from '@/lib/offlineAudio';
import { recordToolUse } from '@/lib/nightTracking';
import { rememberLastTrack } from '@/lib/lastSession';
import { getRememberedTimer, rememberTimer } from '@/lib/timerMemory';
import { syncWidgets } from '@/lib/widgetSync';
import {
  RADIO_ROTATE_MINUTES,
  channelTracks,
  radioChannelById,
  type RadioChannelId,
} from '@/lib/radio';

/**
 * App-wide playback. The player lives here — NOT in the player screen — so a
 * sound keeps going while the user browses the rest of the app, and only
 * stops when they stop it (or the sleep timer finishes its fade). The player
 * screen and the mini-player bar are both just views over this state.
 */

const FADE_IN_MS = 3500;
const FADE_IN_STEPS = 14;

type PlaybackValue = {
  track: SoundTrack | null;
  playing: boolean;
  volume: number;
  timerMin: number | null;
  /** When the timer will have faded the sound to silence (epoch ms). */
  timerEndsAt: number | null;
  /**
   * True when the current track failed to load/play (e.g. no network or a bad
   * stream). The player screen surfaces this with a Retry; `retry()` clears it.
   */
  error: boolean;
  /** Start (or switch to) a track, with a gentle fade-in. */
  play: (trackId: string) => void;
  toggle: () => void;
  /** Re-load the current track after a playback error. */
  retry: () => void;
  /** Full stop: releases audio and clears the mini player. */
  stop: () => void;
  setVolume: (v: number) => void;
  /** Sleep timer; pass null (or the active value) to cancel. */
  setTimer: (min: number | null) => void;
  /** Active radio channel (null when on a single track or silent). */
  radioChannel: RadioChannelId | null;
  /** Start a radio channel: plays its tracks in order, rotating every few minutes. */
  startRadio: (channelId: RadioChannelId) => void;
};

const PlaybackContext = createContext<PlaybackValue | null>(null);

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const { tc, t } = useLocale();
  const [track, setTrack] = useState<SoundTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(1);
  const [timerMin, setTimerMin] = useState<number | null>(null);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [radioChannel, setRadioChannel] = useState<RadioChannelId | null>(null);

  const playerRef = useRef<AudioPlayer | null>(null);
  const subRef = useRef<{ remove: () => void } | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Radio rotation timer + queue, kept in refs so a rotation reads fresh values.
  const radioRotationRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const radioQueueRef = useRef<string[]>([]);
  const radioIndexRef = useRef(0);
  const volumeRef = useRef(1);
  const playingRef = useRef(false);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    // 'doNotMix' makes Namflix the device's "now playing" app, which is what
    // puts it on the lock screen / in the notification shade with controls.
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(
      () => undefined,
    );
    return () => {
      if (fadeRef.current) clearInterval(fadeRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (radioRotationRef.current) clearTimeout(radioRotationRef.current);
      subRef.current?.remove();
      subRef.current = null;
      playerRef.current?.release();
      // Drop the reference too: if the provider mounts again (Fast Refresh, a
      // remount), a released player must never be touched — that throws
      // NativeSharedObjectNotFoundException.
      playerRef.current = null;
    };
  }, []);

  const clearFade = () => {
    if (fadeRef.current) clearInterval(fadeRef.current);
    fadeRef.current = null;
  };

  // Tear down the current player + its status listener. Used before loading a
  // new track and on full stop, so a failed or replaced player never lingers.
  const releasePlayer = () => {
    subRef.current?.remove();
    subRef.current = null;
    try {
      playerRef.current?.clearLockScreenControls();
    } catch {
      // not active for the lock screen — nothing to clear
    }
    playerRef.current?.release();
    playerRef.current = null;
  };

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setTimerMin(null);
    setTimerEndsAt(null);
  }, []);

  const clearRadio = useCallback(() => {
    if (radioRotationRef.current) clearTimeout(radioRotationRef.current);
    radioRotationRef.current = null;
    radioQueueRef.current = [];
    radioIndexRef.current = 0;
    setRadioChannel(null);
  }, []);

  const applyVolume = useCallback((v: number) => {
    volumeRef.current = v;
    setVolumeState(v);
    if (playerRef.current) playerRef.current.volume = v;
  }, []);

  const stop = useCallback(() => {
    clearFade();
    clearTimer();
    clearRadio();
    releasePlayer();
    setError(false);
    setTrack(null);
    setPlaying(false);
  }, [clearTimer, clearRadio]);

  // Gradual end-of-timer fade: eased over `fadeMs`, then pause and restore the
  // chosen volume so the next play starts where the person left it.
  const startFadeOut = useCallback((fadeMs: number) => {
    clearFade();
    const from = volumeRef.current;
    const started = Date.now();
    const floor = isArmedSoon(currentWakeAlarm()) ? Math.min(WHISPER_VOLUME, from) : 0;
    fadeRef.current = setInterval(() => {
      const v = Math.max(floor, fadedVolume(from, Date.now() - started, fadeMs));
      if (playerRef.current) playerRef.current.volume = v;
      if (floor > 0 && Date.now() - started >= fadeMs) {
        // Keep whispering until the wake-up takes over.
        clearFade();
        setTimerMin(null);
        setTimerEndsAt(null);
        timerRef.current = null;
        return;
      }
      if (v <= 0) {
        clearFade();
        playerRef.current?.pause();
        if (playerRef.current) playerRef.current.volume = volumeRef.current;
        setPlaying(false);
        setTimerMin(null);
        setTimerEndsAt(null);
        timerRef.current = null;
      }
    }, FADE_TICK_MS);
  }, []);

  // Create a fresh player for a track, wire its status listener (to catch load
  // failures), and fade it in. Any synchronous failure flips `error` too.
  const loadAndPlay = useCallback((next: SoundTrack) => {
    clearFade();
    releasePlayer();
    setError(false);
    try {
      // Prefer a downloaded local file (reliable at night), else the stream.
      const player = createAudioPlayer({ uri: playableUri(next) });
      player.loop = true;
      player.volume = 0; // fade in below
      let lastPlaying: boolean | null = null;
      subRef.current = player.addListener('playbackStatusUpdate', (status) => {
        // A failed stream reports an 'error' playback state; surface it so the
        // player screen can offer Retry instead of sitting silently.
        if (status.playbackState === 'error') setError(true);
        else if (status.isLoaded) setError(false);
        // Play/pause from the lock screen, Control Center, headphones or the
        // Android notification changes the player outside the app: follow it.
        // Edge-triggered so the brief "not yet playing" while loading is ignored.
        if (lastPlaying !== null && status.playing !== lastPlaying) setPlaying(status.playing);
        lastPlaying = status.playing;
      });
      player.play();
      try {
        player.setActiveForLockScreen(
          true,
          { title: tc(next.title), artist: 'Namflix', albumTitle: t('lockScreenAlbum'), artworkUrl: LOCK_SCREEN_ARTWORK_URL },
          { showSeekForward: false, showSeekBackward: false },
        );
      } catch {
        // Lock-screen controls are a nicety; playback continues without them.
      }
      playerRef.current = player;
      setTrack(next);
      setPlaying(true);
      void recordToolUse('sound');
      void rememberLastTrack(next.id).then(syncWidgets);

      let step = 0;
      fadeRef.current = setInterval(() => {
        step += 1;
        const v = Math.min(volumeRef.current, (step / FADE_IN_STEPS) * volumeRef.current);
        if (playerRef.current) playerRef.current.volume = v;
        if (step >= FADE_IN_STEPS) clearFade();
      }, FADE_IN_MS / FADE_IN_STEPS);
    } catch {
      releasePlayer();
      setTrack(next);
      setPlaying(false);
      setError(true);
    }
  }, [tc, t]);

  // Start a sleep timer of `min` minutes, replacing any running one.
  const armTimer = useCallback(
    (min: number) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setTimerMin(min);
      setTimerEndsAt(Date.now() + min * 60_000);
      timerRef.current = setTimeout(() => startFadeOut(fadeMsFor(min)), fadeStartMs(min));
    },
    [startFadeOut],
  );

  // A sound starting with no timer running gets the timer chosen last time.
  const armRememberedTimer = useCallback(() => {
    if (timerRef.current) return;
    const min = getRememberedTimer();
    if (min !== null) armTimer(min);
  }, [armTimer]);

  const play = useCallback(
    (trackId: string) => {
      const next = trackById(trackId);
      if (!next) return;
      // Picking a specific track means leaving radio — the user chose.
      clearRadio();
      // Same track already loaded and healthy — just resume.
      if (track?.id === trackId && playerRef.current && !error) {
        if (!playing) {
          playerRef.current.play();
          setPlaying(true);
          armRememberedTimer();
        }
        return;
      }
      loadAndPlay(next);
      armRememberedTimer();
    },
    [track, playing, error, loadAndPlay, clearRadio, armRememberedTimer],
  );

  // Walk the channel's queue, looping it; rescheduled on every advance.
  const scheduleRotation = useCallback(() => {
    if (radioRotationRef.current) clearTimeout(radioRotationRef.current);
    radioRotationRef.current = setTimeout(() => {
      const q = radioQueueRef.current;
      if (q.length === 0) return;
      radioIndexRef.current = (radioIndexRef.current + 1) % q.length;
      const next = trackById(q[radioIndexRef.current]);
      if (next) loadAndPlay(next);
      scheduleRotation();
    }, RADIO_ROTATE_MINUTES * 60_000);
  }, [loadAndPlay]);

  const startRadio = useCallback(
    (channelId: RadioChannelId) => {
      const channel = radioChannelById(channelId);
      if (!channel) return;
      const queue = channelTracks(channel);
      if (queue.length === 0) return;
      // A second tap on the channel that is already on should not restart it.
      if (radioChannel === channelId && playerRef.current) return;
      radioQueueRef.current = queue;
      radioIndexRef.current = 0;
      setRadioChannel(channelId);
      const first = trackById(queue[0]);
      if (first) loadAndPlay(first);
      scheduleRotation();
      armRememberedTimer();
    },
    [radioChannel, loadAndPlay, scheduleRotation, armRememberedTimer],
  );

  const retry = useCallback(() => {
    if (track) loadAndPlay(track);
  }, [track, loadAndPlay]);

  const toggle = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      // The player is gone but a sound is still shown: load it again.
      if (track) loadAndPlay(track);
      return;
    }
    clearFade();
    player.volume = volumeRef.current;
    if (playing) {
      player.pause();
      setPlaying(false);
    } else {
      player.play();
      setPlaying(true);
    }
  }, [playing, track, loadAndPlay]);

  const setTimer = useCallback(
    (min: number | null) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
      if (min === null || min === timerMin) {
        clearFade();
        if (playerRef.current) playerRef.current.volume = volumeRef.current;
        setTimerMin(null);
        setTimerEndsAt(null);
        void rememberTimer(null);
        return;
      }
      armTimer(min);
      void rememberTimer(min);
    },
    [timerMin, armTimer],
  );

  const value = useMemo<PlaybackValue>(
    () => ({
      track, playing, volume, timerMin, timerEndsAt, error, play, toggle, retry, stop,
      setVolume: applyVolume, setTimer, radioChannel, startRadio,
    }),
    [track, playing, volume, timerMin, timerEndsAt, error, play, toggle, retry, stop, applyVolume, setTimer, radioChannel, startRadio],
  );

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>;
}

export function usePlayback(): PlaybackValue {
  const ctx = useContext(PlaybackContext);
  if (!ctx) throw new Error('usePlayback must be used within PlaybackProvider');
  return ctx;
}
