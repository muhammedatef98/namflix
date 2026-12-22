import { useEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from '@/components/AppText';
import Slider from '@react-native-community/slider';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from '@/lib/haptics';
import Svg, { Path, Rect } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { useFavorites } from '@/contexts/FavoritesContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import { useFeatureGate } from '@/hooks/useFeatureGate';
import { useTheme } from '@/contexts/ThemeContext';
import { SleepTimerPicker } from '@/components/SleepTimerPicker';
import { BackButton } from '@/components/BackButton';
import { NightPalette, FONT } from '@/constants/theme';
import { SoundArt } from '@/components/SoundArt';
import { trackById } from '@/lib/mediaLibrary';
import { SLEEP_TIPS } from '@/lib/sleepTips';
import { dailyIndex } from '@/lib/daily';
import { localUriFor, downloadTrack, removeDownload } from '@/lib/offlineAudio';
import { minutesLeft } from '@/lib/sleepTimer';
import { createIdleTimer, type IdleTimer } from '@/lib/idleTimer';
import { BreathPacer } from '@/components/BreathPacer';
import { setScreenDark } from '@/lib/screenDark';
import { usePlayerSwitch } from '@/hooks/usePlayerSwitch';
import { LayerSheet } from '@/components/LayerSheet';
import { arabicDigits } from '@/lib/i18n';

const COUNTDOWN_TICK_MS = 15_000;
/** With a sleep timer running, the screen goes dark after this long untouched. */
const AUTO_DARK_MS = 60_000;

/** "Fades out in N min", shown large under the title while a timer runs. */
function TimerCountdown({ endsAt }: { endsAt: number }) {
  const { t, lang } = useLocale();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), COUNTDOWN_TICK_MS);
    return () => clearInterval(id);
  }, [endsAt]);
  const n = minutesLeft(endsAt, now);
  return (
    <Text style={styles.countdown} accessibilityLiveRegion="polite">
      {t('timerFades').replace('{n}', lang === 'ar' ? arabicDigits(n) : String(n))}
    </Text>
  );
}

/** Small chevron to step to the previous / next sound. */
function StepButton({ dir, label, onPress }: { dir: 'left' | 'right'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel={label} style={styles.stepBtn}>
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path
          d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}
          stroke="rgba(242,201,166,0.55)"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </Pressable>
  );
}

/** Phone with a crescent: the screen-off control. */
function ScreenOffIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path d="M20 14.5 A 7.5 7.5 0 1 1 9.5 4 A 6 6 0 0 0 20 14.5 Z" fill="none" stroke={color} strokeWidth={1.7} strokeLinejoin="round" />
    </Svg>
  );
}

type DownloadState = 'idle' | 'busy' | 'done';

/** Download / downloaded control for the active track. */
function DownloadIcon({ state, color }: { state: DownloadState; color: string }) {
  if (state === 'done') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M5 12.5 L10 17.5 L19 7" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path d="M12 3 V15 M7 10.5 L12 15.5 L17 10.5 M5 19.5 H19" stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PlayPauseIcon({ playing }: { playing: boolean }) {
  return (
    <Svg width={30} height={30} viewBox="0 0 24 24">
      {playing ? (
        <>
          <Rect x="6" y="5" width="4" height="14" rx="1.5" fill={NightPalette.voidBlack} />
          <Rect x="14" y="5" width="4" height="14" rx="1.5" fill={NightPalette.voidBlack} />
        </>
      ) : (
        <Path d="M8 5.5 L18 12 L8 18.5 Z" fill={NightPalette.voidBlack} />
      )}
    </Svg>
  );
}

/** A heart that fills when the sound is saved to favourites. */
function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M12 20.5 C7 16.5 3.5 13.2 3.5 9.4 A4.6 4.6 0 0 1 12 6.6 A4.6 4.6 0 0 1 20.5 9.4 C20.5 13.2 17 16.5 12 20.5 Z"
        fill={filled ? RED : 'none'}
        stroke={filled ? RED : 'rgba(242,201,166,0.75)'}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const TIP_MS = 11000;
const KEEP_AWAKE_TAG = 'namflix-player';

/**
 * Full-screen view over the global PlaybackContext. Leaving this screen never
 * stops the sound — playback only ends from the stop control, the mini
 * player's ✕, or the sleep timer's fade.
 */
export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, tc, isRTL } = useLocale();
  const { accent } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const playback = usePlayback();
  const { isLocked } = useFeatureGate();
  const router = useRouter();

  const screenTrack = trackById(id);
  const nav = usePlayerSwitch(screenTrack);

  // Captions start on today's tip and walk the list in order, so each night
  // opens on a different one.
  const [tipIndex, setTipIndex] = useState(() => dailyIndex(SLEEP_TIPS.length, new Date(), 3));
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');
  const tipRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [blackout, setBlackout] = useState(false);
  const blackoutOpacity = useSharedValue(0);
  const tipOpacity = useSharedValue(0);

  // Deep links (namflix://player/…) skip the cards, so the gate is enforced
  // here too: a premium sound reached directly sends the user to the paywall
  // instead of playing.
  const gated = screenTrack != null && isLocked(`/player/${screenTrack.id}`);
  useEffect(() => {
    if (gated) router.replace('/premium');
  }, [gated, router]);

  // Hand this track to the global player (no-op if it's already the one playing).
  useEffect(() => {
    if (screenTrack && !gated) playback.play(screenTrack.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenTrack?.id, gated]);

  const isThisTrack = playback.track?.id === screenTrack?.id;
  const playing = isThisTrack && playback.playing;

  // Reflect on-disk download state for this track.
  useEffect(() => {
    if (!screenTrack) return;
    setDownloadState(localUriFor(screenTrack.id) ? 'done' : 'idle');
    // Keyed on the id: the track object is looked up fresh each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenTrack?.id]);

  const onDownloadPress = async () => {
    if (!screenTrack || downloadState === 'busy') return;
    Haptics.selectionAsync().catch(() => undefined);
    if (downloadState === 'done') {
      await removeDownload(screenTrack.id);
      setDownloadState('idle');
      return;
    }
    setDownloadState('busy');
    const ok = await downloadTrack(screenTrack);
    setDownloadState(ok ? 'done' : 'idle');
    if (ok) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  };

  // Keep the screen awake only while this sound actually plays and we're here.
  useEffect(() => {
    if (playing) void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    else void deactivateKeepAwake(KEEP_AWAKE_TAG);
    return () => {
      void deactivateKeepAwake(KEEP_AWAKE_TAG);
    };
  }, [playing]);

  // Rotate the calming tip captions while playing.
  useEffect(() => {
    if (!playing) return;
    tipOpacity.value = withTiming(1, { duration: 1200 });
    tipRef.current = setInterval(() => {
      tipOpacity.value = withSequence(
        withTiming(0, { duration: 900 }),
        withTiming(1, { duration: 1400 }),
      );
      setTipIndex((i) => (i + 1) % Math.max(1, SLEEP_TIPS.length));
    }, TIP_MS);
    return () => {
      if (tipRef.current) clearInterval(tipRef.current);
    };
  }, [playing, tipOpacity]);

  const toggleBlackout = () => {
    const next = !blackout;
    setBlackout(next);
    blackoutOpacity.value = withTiming(next ? 1 : 0, { duration: 600 });
  };

  // Tell the app-wide warm veil to step aside while the screen is black, and
  // put it back on leaving the player.
  useEffect(() => {
    setScreenDark(blackout);
    return () => setScreenDark(false);
  }, [blackout]);

  // With a sleep timer set and the sound playing, darken the screen on its own
  // after a minute untouched: the person has most likely put the phone down.
  const idleRef = useRef<IdleTimer | null>(null);
  const autoDark = playing && playback.timerEndsAt !== null && !blackout;
  useEffect(() => {
    if (!autoDark) return;
    const idle = createIdleTimer(AUTO_DARK_MS, () => {
      setBlackout(true);
      blackoutOpacity.value = withTiming(1, { duration: 1500 });
    });
    idleRef.current = idle;
    return () => {
      idle.cancel();
      idleRef.current = null;
    };
  }, [autoDark, blackoutOpacity]);

  const blackoutStyle = useAnimatedStyle(() => ({ opacity: blackoutOpacity.value }));
  const tipStyle = useAnimatedStyle(() => ({ opacity: tipOpacity.value }));

  if (!screenTrack) {
    return (
      <View style={styles.missingFill}>
        <Text style={styles.missing}>—</Text>
      </View>
    );
  }

  return (
    <View style={styles.fill} onTouchStart={() => idleRef.current?.poke()}>
      <SoundArt type={screenTrack.art} />
      <LinearGradient
        colors={['rgba(10,5,3,0.25)', 'rgba(10,5,3,0.75)', NightPalette.voidBlack]}
        locations={[0, 0.55, 1]}
        style={styles.fill}
      >
        <SafeAreaView style={styles.fill}>
          <View style={[styles.topRow, isRTL && styles.rowRTL]}>
            <BackButton solid />
            <View style={[styles.topActions, isRTL && styles.rowRTL]}>
              <Pressable
                onPress={onDownloadPress}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityState={{ busy: downloadState === 'busy', selected: downloadState === 'done' }}
                accessibilityLabel={
                  downloadState === 'done'
                    ? t('downloadRemove')
                    : downloadState === 'busy'
                      ? t('downloading')
                      : t('download')
                }
                style={({ pressed }) => [styles.heartBtn, pressed && styles.heartPressed]}
              >
                {downloadState === 'busy' ? (
                  <ActivityIndicator size="small" color={accent} />
                ) : (
                  <DownloadIcon state={downloadState} color={downloadState === 'done' ? accent : 'rgba(242,201,166,0.75)'} />
                )}
              </Pressable>
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => undefined);
                  toggleFavorite(screenTrack.id);
                }}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityState={{ selected: isFavorite(screenTrack.id) }}
                accessibilityLabel={isFavorite(screenTrack.id) ? t('removeFavorite') : t('addFavorite')}
                style={({ pressed }) => [styles.heartBtn, pressed && styles.heartPressed]}
              >
                <HeartIcon filled={isFavorite(screenTrack.id)} />
              </Pressable>
            </View>
          </View>

          <View style={styles.body}>
            {/* Swipe sideways here for the next / previous sound of this kind. */}
            <View style={styles.head} {...nav.panHandlers}>
              <View style={styles.titleRow}>
                {/* Left chevron: back in English, onward in Arabic. */}
                <StepButton dir="left" label={t(isRTL ? 'nextSound' : 'prevSound')} onPress={() => nav.go(isRTL ? 1 : -1)} />
                <Text style={styles.title}>{tc(screenTrack.title)}</Text>
                <StepButton dir="right" label={t(isRTL ? 'prevSound' : 'nextSound')} onPress={() => nav.go(isRTL ? -1 : 1)} />
              </View>
              <Text style={styles.subtitle}>{tc(screenTrack.subtitle)}</Text>
              {playback.timerEndsAt !== null && <TimerCountdown endsAt={playback.timerEndsAt} />}
              <Pressable
                onPress={() => nav.setLayerOpen(true)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.layerPill, { borderColor: accent }, isRTL && styles.rowRTL, pressed && styles.heartPressed]}
              >
                <Text style={[styles.layerPlus, { color: accent }]}>+</Text>
                <Text style={[styles.layerText, { color: accent }]}>{t('addLayer')}</Text>
              </Pressable>
            </View>

            {isThisTrack && playback.error ? (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Text style={[styles.errorText, isRTL && styles.rtl]}>{t('audioError')}</Text>
                <Pressable
                  onPress={() => playback.retry()}
                  accessibilityRole="button"
                  accessibilityLabel={t('retry')}
                  style={({ pressed }) => [styles.retryBtn, { borderColor: accent }, pressed && styles.heartPressed]}
                >
                  <Text style={[styles.retryText, { color: accent }]}>{t('retry')}</Text>
                </Pressable>
              </View>
            ) : (
              /* Rotating, calming caption drawn from the app's methods. */
              <View style={styles.tipArea}>
                <Animated.Text style={[styles.tip, tipStyle]}>{tc(SLEEP_TIPS[tipIndex])}</Animated.Text>
              </View>
            )}

            <Pressable
              style={[styles.playBtn, { backgroundColor: accent }]}
              accessibilityRole="button"
              accessibilityLabel={playing ? t('pause') : t('play')}
              onPress={() => {
                Haptics.selectionAsync().catch(() => undefined);
                if (isThisTrack) playback.toggle();
                else playback.play(screenTrack.id);
              }}
            >
              <PlayPauseIcon playing={playing} />
            </Pressable>

            {/* Volume */}
            {/* Always quiet → loud from left to right: the native slider can't mirror. */}
            <View style={styles.volumeRow}>
              <Svg width={16} height={16} viewBox="0 0 24 24">
                <Path d="M4 9v6h4l5 4V5L8 9H4z" fill="rgba(242,201,166,0.5)" />
              </Svg>
              <Slider
                style={styles.volumeSlider}
                accessibilityLabel={t('volume')}
                value={playback.volume}
                onValueChange={playback.setVolume}
                minimumTrackTintColor={accent}
                maximumTrackTintColor={NightPalette.surface}
                thumbTintColor={accent}
              />
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path
                  d="M4 9v6h4l5 4V5L8 9H4z M16 8a5 5 0 0 1 0 8 M18.5 5.5a9 9 0 0 1 0 13"
                  stroke="rgba(242,201,166,0.7)"
                  strokeWidth={1.6}
                  fill="rgba(242,201,166,0.5)"
                  strokeLinecap="round"
                />
              </Svg>
            </View>

            <SleepTimerPicker
              timerMin={playback.timerMin}
              endsAt={playback.timerEndsAt}
              onSelect={playback.setTimer}
              accent={accent}
              showLeft={false}
            />

            <Pressable
              style={({ pressed }) => [styles.blackoutBtn, isRTL && styles.rowRTL, pressed && styles.heartPressed]}
              onPress={toggleBlackout}
              accessibilityRole="button"
            >
              <ScreenOffIcon color={accent} />
              <Text style={styles.blackoutText}>{t('screenOff')}</Text>
            </Pressable>
            {autoDark && <Text style={styles.autoDarkHint}>{t('screenAutoOff')}</Text>}
          </View>
        </SafeAreaView>
      </LinearGradient>

      <LayerSheet
        visible={nav.layerOpen}
        tracks={nav.layerTracks}
        locked={nav.mixerLocked}
        accent={accent}
        onPick={nav.pickLayer}
        onClose={() => nav.setLayerOpen(false)}
      />

      <Animated.View pointerEvents={blackout ? 'auto' : 'none'} style={[styles.blackout, blackoutStyle]}>
        <Pressable style={styles.blackoutFill} onPress={toggleBlackout} accessibilityLabel={t('tapToWake')}>
          {blackout && <BreathPacer />}
          <Text style={[styles.wakeHint, styles.wakeHintBottom]}>{t('tapToWake')}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const RED = '#FF3300';

const styles = StyleSheet.create({
  fill: { flex: 1 },
  missingFill: { flex: 1, backgroundColor: NightPalette.voidBlack, alignItems: 'center', justifyContent: 'center' },
  missing: { color: NightPalette.dimText, fontSize: 40 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 14 },
  rowRTL: { flexDirection: 'row-reverse' },
  heartBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,8,4,0.88)',
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.45)',
    marginTop: 6,
  },
  heartPressed: { opacity: 0.7 },
  body: { flex: 1, paddingHorizontal: 24, justifyContent: 'center', paddingBottom: 24 },
  head: { alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  stepBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#F2C9A6', fontSize: 28, fontFamily: FONT.bold, lineHeight: 40, textAlign: 'center', flexShrink: 1 },
  layerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(16,8,4,0.6)',
  },
  layerPlus: { fontSize: 16, lineHeight: 20, fontFamily: FONT.bold },
  layerText: { fontSize: 13.5, lineHeight: 20, fontFamily: FONT.medium },
  subtitle: { color: NightPalette.dimText, fontSize: 15, marginTop: 6, lineHeight: 24, textAlign: 'center' },
  countdown: { color: '#F2C9A6', fontSize: 15, fontFamily: FONT.medium, marginTop: 14, lineHeight: 22, textAlign: 'center', opacity: 0.9 },
  tipArea: { minHeight: 72, justifyContent: 'center', marginTop: 20, marginBottom: 6 },
  tip: { color: NightPalette.textPrimary, fontSize: 17, lineHeight: 28, fontFamily: FONT.medium, textAlign: 'center' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  errorBox: { minHeight: 72, justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 20, marginBottom: 6 },
  errorText: { color: NightPalette.dimText, fontSize: 14, lineHeight: 22, textAlign: 'center', paddingHorizontal: 20 },
  retryBtn: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 9 },
  retryText: { fontSize: 14, fontFamily: FONT.bold, lineHeight: 20 },
  playBtn: {
    alignSelf: 'center',
    marginTop: 10,
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
    paddingHorizontal: 8,
  },
  volumeSlider: { flex: 1, height: 32 },
  controlLabel: { color: NightPalette.dimText, fontSize: 12, marginTop: 18, marginBottom: 12, lineHeight: 18, textAlign: 'center' },
  timerRow: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
  },
  chipOn: { backgroundColor: NightPalette.amber, borderColor: NightPalette.amber },
  chipText: { color: NightPalette.dimText, fontSize: 14, lineHeight: 20 },
  chipTextOn: { color: NightPalette.voidBlack, fontFamily: FONT.bold },
  blackoutBtn: {
    marginTop: 26,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.4)',
    backgroundColor: 'rgba(36,17,9,0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  blackoutText: { color: '#F2C9A6', fontSize: 15, fontFamily: FONT.medium, lineHeight: 22 },
  blackout: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000000' },
  blackoutFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wakeHint: { color: 'rgba(255,51,0,0.14)', fontSize: 13, lineHeight: 20 },
  wakeHintBottom: { position: 'absolute', bottom: 60 },
  autoDarkHint: { color: NightPalette.dimText, fontSize: 12.5, lineHeight: 19, textAlign: 'center', marginTop: 10, opacity: 0.85 },
});
