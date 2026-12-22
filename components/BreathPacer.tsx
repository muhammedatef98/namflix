/**
 * A barely-there circle for the dark screen that grows and shrinks on the
 * 4-7-8 rhythm: in for 4 s, hold for 7 s, out for 8 s. Anyone still awake can
 * follow it; anyone asleep won't notice it. Skipped under Reduce Motion.
 */
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const INHALE_MS = 4000;
const HOLD_MS = 7000;
const EXHALE_MS = 8000;
const MIN_SCALE = 0.45;
const SIZE = 220;
const ease = Easing.inOut(Easing.sin);

export function BreathPacer() {
  const reduceMotion = useReducedMotion();
  const breath = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: INHALE_MS, easing: ease }),
        withDelay(HOLD_MS, withTiming(0, { duration: EXHALE_MS, easing: ease })),
      ),
      -1,
    );
    return () => cancelAnimation(breath);
  }, [reduceMotion, breath]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: MIN_SCALE + (1 - MIN_SCALE) * breath.value }],
    opacity: 0.5 + 0.5 * breath.value,
  }));

  if (reduceMotion) return null;
  return <Animated.View pointerEvents="none" style={[styles.circle, style]} />;
}

const styles = StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 1.5,
    // Deep red and very faint: on a black screen in a dark room it reads, but
    // gives off almost no light.
    borderColor: 'rgba(255,51,0,0.16)',
    backgroundColor: 'rgba(255,51,0,0.035)',
  },
});
