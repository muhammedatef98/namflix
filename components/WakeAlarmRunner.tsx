/**
 * Runs the gentle wake-up while Namflix is alive overnight: at ramp start it
 * eases the sleep sound out, fades a soft morning sound in over the chosen
 * minutes, and shows a calm "Good morning" sheet. Also routes a tap on the
 * backup notification to the sleep diary.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AppText';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import { useMixer } from '@/contexts/MixerContext';
import { NightPalette, FONT } from '@/constants/theme';
import { Logo } from '@/components/Logo';
import { SOUND_TRACKS } from '@/lib/mediaLibrary';
import { playableUri } from '@/lib/offlineAudio';
import {
  loadWakeAlarm,
  nextRampStart,
  nextWakeAt,
  onWakeAlarmChange,
  type WakeAlarm,
} from '@/lib/wakeAlarm';

const TICK_MS = 1000;
const WAKE_VOLUME = 0.9;
const SLEEP_FADE_MS = 60_000;

export function WakeAlarmRunner() {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const router = useRouter();
  const playback = usePlayback();
  const mixer = useMixer();
  const [alarm, setAlarm] = useState<WakeAlarm | null>(null);
  const [ringing, setRinging] = useState(false);
  const playerRef = useRef<AudioPlayer | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // The alarm time already rung (or dismissed), so reopening the app inside
  // the fade window does not ring it a second time.
  const rungForRef = useRef<number | null>(null);
  const sleepRef = useRef({ playback, mixer });
  sleepRef.current = { playback, mixer };

  useEffect(() => {
    void loadWakeAlarm().then(setAlarm);
    return onWakeAlarmChange(setAlarm);
  }, []);

  // Tapping the backup "Good morning" notification opens the diary.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((res) => {
      const url = res.notification.request.content.data?.url;
      if (url === '/diary') router.push('/diary');
    });
    return () => sub.remove();
  }, [router]);

  const stopWake = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    playerRef.current?.release();
    playerRef.current = null;
    setRinging(false);
  }, []);

  const startRamp = useCallback(
    (rampMs: number, wakeAt: number, soundId: string) => {
      const track = SOUND_TRACKS.find((s) => s.id === soundId);
      if (!track || playerRef.current) return;
      if (rungForRef.current === wakeAt) return;
      rungForRef.current = wakeAt;
      const { playback: pb, mixer: mx } = sleepRef.current;
      const sleepVol = pb.volume;
      const mixVols = mx.layers.map((l) => [l.track.id, l.volume] as const);
      try {
        const p = createAudioPlayer({ uri: playableUri(track) });
        p.loop = true;
        p.volume = 0;
        p.play();
        playerRef.current = p;
      } catch {
        return; // the backup notification still sounds at the alarm time
      }
      setRinging(true);
      const started = Date.now();
      let sleepDone = false;
      tickRef.current = setInterval(() => {
        const elapsed = Date.now() - started;
        // Ease the night sound out over the first minute, then stop it.
        if (!sleepDone) {
          const k = Math.max(0, 1 - elapsed / SLEEP_FADE_MS);
          if (pb.track) pb.setVolume(sleepVol * k);
          for (const [id, v] of mixVols) mx.setVolume(id, v * k);
          if (k === 0) {
            sleepDone = true;
            pb.stop();
            pb.setVolume(sleepVol);
            mx.clear();
          }
        }
        // Morning sound rises slowly at first (quadratic), full by the alarm time.
        const p = Math.min(1, elapsed / rampMs);
        if (playerRef.current) playerRef.current.volume = WAKE_VOLUME * p * p;
      }, TICK_MS);
    },
    [],
  );

  // Arm a timer for the next ramp; re-arm whenever the app comes back.
  useEffect(() => {
    if (!alarm?.enabled) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const arm = () => {
      if (timer) clearTimeout(timer);
      const rampMs = alarm.rampMin * 60_000;
      const wakeAt = nextWakeAt(alarm).getTime();
      const delay = nextRampStart(alarm).getTime() - Date.now();
      // Inside the ramp window already (e.g. app reopened mid-ramp): start now.
      if (delay <= 0 && delay > -rampMs) startRamp(rampMs + delay, wakeAt, alarm.soundId);
      else timer = setTimeout(() => startRamp(rampMs, wakeAt, alarm.soundId), Math.max(0, delay));
    };
    arm();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && arm());
    return () => {
      if (timer) clearTimeout(timer);
      sub.remove();
    };
  }, [alarm, startRamp]);

  useEffect(() => () => stopWake(), [stopWake]);

  return (
    <Modal visible={ringing} transparent animationType="fade" onRequestClose={stopWake}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { borderColor: accent }]}>
          <Logo size={52} color={accent} />
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('wakeGoodMorning')}</Text>
          <Text style={[styles.body, isRTL && styles.rtl]}>{t('wakeBody')}</Text>
          <Pressable onPress={stopWake} style={({ pressed }) => [styles.btn, { backgroundColor: accent }, pressed && styles.pressed]}>
            <Text style={styles.btnText}>{t('wakeStop')}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              stopWake();
              router.push('/diary');
            }}
            style={styles.link}
          >
            <Text style={[styles.linkText, { color: accent }]}>{t('wakeLogNight')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(5,2,1,0.85)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 26,
    padding: 26,
    backgroundColor: NightPalette.deepEmber,
  },
  title: { color: '#F2C9A6', fontSize: 26, fontFamily: FONT.bold, lineHeight: 36, textAlign: 'center' },
  body: { color: NightPalette.textPrimary, opacity: 0.85, fontSize: 15, lineHeight: 24, textAlign: 'center' },
  rtl: { writingDirection: 'rtl' },
  btn: { marginTop: 6, borderRadius: 999, paddingVertical: 13, paddingHorizontal: 36 },
  btnText: { color: NightPalette.voidBlack, fontSize: 16, fontFamily: FONT.bold, lineHeight: 22 },
  link: { paddingVertical: 8 },
  linkText: { fontSize: 14, fontFamily: FONT.medium, lineHeight: 20 },
  pressed: { opacity: 0.85 },
});
