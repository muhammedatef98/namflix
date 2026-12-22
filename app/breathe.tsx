import { useEffect, useRef, useState } from 'react';
import { FONT } from '@/constants/theme';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { HealthNote } from '@/components/HealthNote';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '@/lib/haptics';
import Svg, { Path, Circle, G } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { ORION } from '@/constants/constellations';
import { useLocale } from '@/contexts/LocaleContext';
import { useRecordTool } from '@/hooks/useRecordTool';
import { BackButton } from '@/components/BackButton';
import { DEFAULT_PACE, PACES, PACE_STORE_KEY, type PaceId } from '@/lib/breathPace';

// Melatonin-friendly palette — no blue channel content.
const RED = '#FF3300';
const DEEP = '#CC2200';
const SKY = '#1A0000';

// How bright the halo swells on a resonant inhale (there is no hold to glow in).
const RESONANT_GLOW = 0.6;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);

type Phase = 'inhale' | 'hold' | 'exhale';

const PACE_OPTIONS: { id: PaceId; labelKey: 'breathePaceResonant' | 'breathePace478' }[] = [
  { id: 'resonant', labelKey: 'breathePaceResonant' },
  { id: '478', labelKey: 'breathePace478' },
];

export default function BreatheScreen() {
  useRecordTool('breathe');
  const { t, isRTL } = useLocale();
  const LABEL: Record<Phase, string> = {
    inhale: t('breatheIn'),
    hold: t('breatheHold'),
    exhale: t('breatheOut'),
  };
  const [pace, setPace] = useState<PaceId>(DEFAULT_PACE);
  const [phase, setPhase] = useState<Phase>('inhale');

  // offset LEN→0 draws the constellation; glow adds a halo; opacity fades it.
  const offset = useSharedValue(ORION.length);
  const glow = useSharedValue(0);
  const opacity = useSharedValue(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(PACE_STORE_KEY)
      .then((raw) => {
        if (raw === 'resonant' || raw === '478') setPace(raw);
      })
      .catch(() => undefined);
  }, []);

  const choosePace = (next: PaceId) => {
    if (next === pace) return;
    Haptics.selectionAsync().catch(() => undefined);
    setPace(next);
    AsyncStorage.setItem(PACE_STORE_KEY, next).catch(() => undefined);
  };

  useEffect(() => {
    const { inhale, hold, exhale } = PACES[pace];
    const ease = Easing.inOut(Easing.ease);

    // A soft haptic tick marks the start of inhale and exhale — a gentle cue to
    // follow the breath with eyes closed. Never during the quiet hold. Failures
    // (no haptics engine) are swallowed so the cycle keeps running regardless.
    const tick = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    const after = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

    const runInhale = () => {
      setPhase('inhale');
      tick();
      opacity.value = 1;
      offset.value = ORION.length; // reset (instant) before drawing
      offset.value = withTiming(0, { duration: inhale, easing: ease });
      // 4-7-8 clears the halo for the hold to light; resonant swells it with the breath.
      glow.value = hold > 0 ? withTiming(0, { duration: inhale / 2 }) : withTiming(RESONANT_GLOW, { duration: inhale, easing: ease });
      after(inhale, hold > 0 ? runHold : runExhale);
    };
    const runHold = () => {
      setPhase('hold');
      glow.value = withTiming(1, { duration: 900, easing: ease });
      after(hold, runExhale);
    };
    const runExhale = () => {
      setPhase('exhale');
      tick();
      glow.value = withTiming(0, { duration: exhale });
      opacity.value = withTiming(0.15, { duration: exhale, easing: ease });
      after(exhale, runInhale);
    };

    runInhale();
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [pace, glow, offset, opacity]);

  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  const glowProps = useAnimatedProps(() => ({ strokeOpacity: glow.value }));
  const groupProps = useAnimatedProps(() => ({ opacity: opacity.value }));

  return (
    <LinearGradient colors={[SKY, '#0A0000']} style={styles.fill}>
      <SafeAreaView style={styles.fill}>
        <BackButton />
        <View accessibilityRole="radiogroup" style={[styles.paces, isRTL && styles.rowRTL]}>
          {PACE_OPTIONS.map((o) => {
            const on = o.id === pace;
            return (
              <Pressable
                key={o.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => choosePace(o.id)}
                style={[styles.pace, on && styles.paceOn]}
              >
                <Text style={[styles.paceText, on && styles.paceTextOn]}>{t(o.labelKey)}</Text>
              </Pressable>
            );
          })}
        </View>
        {pace === 'resonant' && <Text style={styles.note}>{t('breatheResonantNote')}</Text>}

        <Text style={styles.phase} accessibilityRole="text" accessibilityLiveRegion="polite">
          {LABEL[phase]}
        </Text>

        <Svg viewBox="0 0 300 420" style={styles.svg}>
          <AnimatedG animatedProps={groupProps}>
            {/* halo layer — thick, low opacity, rises during hold */}
            <AnimatedPath
              d={ORION.path}
              stroke={DEEP}
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={ORION.length}
              animatedProps={glowProps}
            />
            {/* crisp constellation line — draws during inhale */}
            <AnimatedPath
              d={ORION.path}
              stroke={RED}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={ORION.length}
              animatedProps={lineProps}
            />
            {ORION.stars.map(([cx, cy], i) => (
              <Circle key={i} cx={cx} cy={cy} r={3} fill={RED} />
            ))}
          </AnimatedG>
        </Svg>

        <Text style={styles.hint}>{t('breatheHint')}</Text>
        <HealthNote kind="mindful" />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  svg: { flex: 1, alignSelf: 'stretch' },
  rowRTL: { flexDirection: 'row-reverse' },
  paces: { flexDirection: 'row', alignSelf: 'center', gap: 8, marginTop: 4 },
  pace: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(204,34,0,0.45)',
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  paceOn: { backgroundColor: 'rgba(204,34,0,0.22)', borderColor: DEEP },
  paceText: { fontSize: 13, lineHeight: 19, color: DEEP, fontFamily: FONT.regular },
  paceTextOn: { color: RED, fontFamily: FONT.bold },
  note: {
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 18,
    color: DEEP,
    marginTop: 10,
    paddingHorizontal: 36,
  },
  phase: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 22,
    lineHeight: 34,
    fontFamily: FONT.light,
    color: RED,
  },
  hint: {
    textAlign: 'center',
    marginBottom: 40,
    fontSize: 12,
    lineHeight: 20,
    color: DEEP,
  },
});
