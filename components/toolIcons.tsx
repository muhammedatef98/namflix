/**
 * One small line icon per tool in the Tools tab, so each tile shows what the
 * tool is about at a glance. All drawn on a 24×24 grid with the same stroke,
 * so they read as one family. Keyed by the tool's route.
 */
import type { ReactElement } from 'react';
import { Circle, Path, Rect } from 'react-native-svg';

type Draw = (color: string) => ReactElement;

const line = (color: string) => ({
  stroke: color,
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
});

const ICONS: Record<string, Draw> = {
  // Your path tonight — steps going down
  '/descent': (c) => <Path d="M3 6h4v4h4v4h4v4h6" {...line(c)} />,
  // Night rescue — a lifebuoy
  '/rescue': (c) => (
    <>
      <Circle cx={12} cy={12} r={8} {...line(c)} />
      <Circle cx={12} cy={12} r={3.5} {...line(c)} />
      <Path d="M9.5 9.5 6.3 6.3M14.5 9.5l3.2-3.2M9.5 14.5l-3.2 3.2M14.5 14.5l3.2 3.2" {...line(c)} />
    </>
  ),
  // 14 nights — a calendar
  '/program': (c) => (
    <>
      <Rect x={4} y={5} width={16} height={15} rx={2.5} {...line(c)} />
      <Path d="M4 10h16M8.5 3v4M15.5 3v4" {...line(c)} />
      <Circle cx={9} cy={14.5} r={1.1} fill={c} />
      <Circle cx={15} cy={14.5} r={1.1} fill={c} />
    </>
  ),
  // Boring on purpose — z z
  '/boring': (c) => <Path d="M4 6h6l-6 7h6M13 12h5l-5 6h5" {...line(c)} />,
  // Stories to read — an open book
  '/stories': (c) => (
    <Path
      d="M12 7c-2.2-1.6-5-2-8-1.5v13c3-.5 5.8-.1 8 1.5 2.2-1.6 5-2 8-1.5v-13c-3-.5-5.8-.1-8 1.5zM12 7v13"
      {...line(c)}
    />
  ),
  // Your sleep window — an hourglass
  '/window': (c) => (
    <Path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 8 4.5 8 8.5s-8 4-8 8.5M16 3.5c0 4.5-8 4.5-8 8.5s8 4 8 8.5" {...line(c)} />
  ),
  // Sleep diary — a notebook
  '/diary': (c) => (
    <>
      <Rect x={5} y={3} width={14} height={18} rx={2.5} {...line(c)} />
      <Path d="M9 8h6M9 12h6M9 16h3.5" {...line(c)} />
    </>
  ),
  // What works for me — bars
  '/insights': (c) => <Path d="M4 20h16M6.5 20v-6M11 20V8M15.5 20v-9M20 20V5" {...line(c)} />,
  // Cosmic mixer — sliders
  '/mixer': (c) => (
    <>
      <Path d="M6 4v16M12 4v16M18 4v16" {...line(c)} />
      <Circle cx={6} cy={15} r={2.2} fill={c} />
      <Circle cx={12} cy={8} r={2.2} fill={c} />
      <Circle cx={18} cy={12.5} r={2.2} fill={c} />
    </>
  ),
  // Sleep beliefs — a light bulb
  '/beliefs': (c) => (
    <Path
      d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"
      {...line(c)}
    />
  ),
  // Cognitive shuffle — crossing arrows
  '/shuffle': (c) => (
    <Path d="M3 7h3c4.5 0 6.5 10 11 10h4M3 17h3c4.5 0 6.5-10 11-10h4M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5" {...line(c)} />
  ),
  // Imagery — a calm landscape
  '/imagery': (c) => (
    <>
      <Rect x={3} y={5} width={18} height={14} rx={2.5} {...line(c)} />
      <Path d="m3 16 5-5 4 4 3-3 6 6" {...line(c)} />
      <Circle cx={16} cy={9} r={1.5} fill={c} />
    </>
  ),
  // Try to stay awake — an open eye
  '/paradox': (c) => (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" {...line(c)} />
      <Circle cx={12} cy={12} r={2.8} {...line(c)} />
    </>
  ),
  // Descending count — lines getting shorter
  '/count': (c) => <Path d="M4 6h16M6.5 10h11M9 14h6M11 18h2" {...line(c)} />,
  // Silent repetition — a loop
  '/suppress': (c) => (
    <Path d="M17 3l3 3-3 3M4 12v-1.5A4.5 4.5 0 0 1 8.5 6H20M7 21l-3-3 3-3M20 12v1.5a4.5 4.5 0 0 1-4.5 4.5H4" {...line(c)} />
  ),
  // Worry release — a flame
  '/worry': (c) => (
    <Path d="M12 3c.8 3.2 5.5 5.2 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.4 1.2-4 2.4-5 0 2 .9 3.2 2.1 3.4 0-3.2-.9-5.6 1-8.9z" {...line(c)} />
  ),
  // Tomorrow list — a checklist
  '/todo': (c) => (
    <>
      <Path d="M10 6.5h10M10 12h10M10 17.5h10" {...line(c)} />
      <Path d="m3.5 6.5 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 10.5" {...line(c)} />
      <Circle cx={5.5} cy={17.5} r={1.6} {...line(c)} />
    </>
  ),
  // Constellation breathing — joined stars
  '/breathe': (c) => (
    <>
      <Path d="M4.5 18 9 9l6 3 4.5-7" {...line(c)} />
      <Circle cx={4.5} cy={18} r={1.9} fill={c} />
      <Circle cx={9} cy={9} r={1.9} fill={c} />
      <Circle cx={15} cy={12} r={1.9} fill={c} />
      <Circle cx={19.5} cy={5} r={1.9} fill={c} />
    </>
  ),
  // Muscle release — tension, then a calm line
  '/pmr': (c) => <Path d="m3 10 2.5-4 2.5 4 2.5-4L13 10l2.5-4L18 10l3-4M3 17h18" {...line(c)} />,
  // Body scan — a figure with a scan line
  '/bodyscan': (c) => (
    <>
      <Circle cx={12} cy={5} r={2.2} {...line(c)} />
      <Path d="M12 8.5V15M8.5 11h7M12 15l-3 5.5M12 15l3 5.5" {...line(c)} />
      <Path d="M3 12h2.5M18.5 12H21" {...line(c)} />
    </>
  ),
  // Heavy & warm — a warm sun
  '/autogenic': (c) => (
    <>
      <Circle cx={12} cy={12} r={4} {...line(c)} />
      <Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" {...line(c)} />
    </>
  ),
  // Senses in the dark (grounding) — a sprout
  '/grounding': (c) => (
    <Path d="M12 21v-8M12 13c0-4.2 3-7 8-7 0 5-3 7-8 7zM12 15.5c0-3.2-2.2-5.5-6.5-5.5 0 3.3 2.2 5.5 6.5 5.5zM8 21h8" {...line(c)} />
  ),
  // Wind-down — the moon setting over the horizon
  '/winddown': (c) => (
    <>
      <Path d="M15.5 13A5.5 5.5 0 1 1 10 6.5a4.3 4.3 0 0 0 5.5 6.5z" {...line(c)} />
      <Path d="M3 17.5h18M7 21h10" {...line(c)} />
    </>
  ),
  // Caffeine cutoff — a coffee cup
  '/caffeine': (c) => (
    <Path d="M4 9h12v4.5A5.5 5.5 0 0 1 10.5 19h-1A5.5 5.5 0 0 1 4 13.5V9zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M12 3.5v2.5" {...line(c)} />
  ),
  // Warm-bath timer — a bathtub
  '/bath': (c) => (
    <Path d="M3 12h18v1.5a5.5 5.5 0 0 1-5.5 5.5h-7A5.5 5.5 0 0 1 3 13.5V12zM6 12V6.5a2.2 2.2 0 0 1 4.4 0M7 19l-1 2M17 19l1 2" {...line(c)} />
  ),
};

/** Routes that have their own icon (checked by a test against the catalogue). */
export const TOOL_ICON_ROUTES: readonly string[] = Object.keys(ICONS);

/** The tool's own icon, or null if it has none (the tile then uses its kind's icon). */
export function toolIcon(route: string, color: string): ReactElement | null {
  const draw = ICONS[route];
  return draw ? draw(color) : null;
}
