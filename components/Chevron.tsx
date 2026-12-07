import Svg, { Path } from 'react-native-svg';

/**
 * Direction-aware chevron — replaces the "→ / ←" text arrows so every forward
 * cue shares the logo's line weight. `forward` points with the reading
 * direction: right in English, left in Arabic.
 */
export function Chevron({
  color,
  size = 16,
  isRTL = false,
  strokeWidth = 2,
}: {
  color: string;
  size?: number;
  isRTL?: boolean;
  strokeWidth?: number;
}) {
  const d = isRTL ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      <Path d={d} stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
