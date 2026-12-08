import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

/** Gap between sections so the screen settles from top to bottom. */
const STAGGER_MS = 60;
/** After this many sections the rest appear together, so nothing waits long. */
const MAX_STAGGERED = 6;
const DURATION_MS = 420;

type Props = {
  /** Position on screen, top first. */
  index: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Brings a section in with a short rise and fade, one after another. With the
 * system's reduce-motion setting on, sections appear at once without moving.
 */
export function Reveal({ index, children, style }: Props) {
  const entering = FadeInDown.delay(Math.min(index, MAX_STAGGERED) * STAGGER_MS)
    .duration(DURATION_MS)
    .reduceMotion(ReduceMotion.System);

  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}
