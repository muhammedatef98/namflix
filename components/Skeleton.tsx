import { useEffect } from 'react';
import { View, StyleSheet, type DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';

const PULSE_MS = 900;
const LOW = 0.35;
const HIGH = 0.7;

type Line = { width: DimensionValue; height: number };

type Props = {
  /** Placeholder lines inside each card, top first. */
  lines?: readonly Line[];
  /** How many placeholder cards to show. */
  cards?: number;
};

const DEFAULT_LINES: readonly Line[] = [
  { width: '40%', height: 12 },
  { width: '85%', height: 16 },
  { width: '65%', height: 16 },
];

/**
 * Shaped placeholders shown while stored data loads, so the layout does not
 * jump and an empty state is never shown by mistake. They pulse gently; with
 * reduce-motion on they stay still.
 */
export function Skeleton({ lines = DEFAULT_LINES, cards = 2 }: Props) {
  const { t, isRTL } = useLocale();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(LOW);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(
      withTiming(HIGH, { duration: PULSE_MS, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [opacity, reduceMotion]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('loadingLabel')}>
      {Array.from({ length: cards }, (_, c) => (
        <Animated.View key={c} style={[styles.card, pulse]}>
          {lines.map((line, i) => (
            <View
              key={i}
              style={[
                styles.line,
                { width: line.width, height: line.height },
                isRTL && styles.lineRTL,
              ]}
            />
          ))}
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.25)',
    backgroundColor: 'rgba(36,17,9,0.55)',
    padding: 18,
    gap: 10,
    marginBottom: 12,
  },
  line: { borderRadius: 6, backgroundColor: 'rgba(242,201,166,0.16)' },
  lineRTL: { alignSelf: 'flex-end' },
});
